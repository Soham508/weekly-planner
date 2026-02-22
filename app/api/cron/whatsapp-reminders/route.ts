import { createClient } from "@supabase/supabase-js";

type ReminderEvent = {
  id: string;
  title: string;
  description?: string | null;
  type: string;
  priority: string;
  start_time?: string | null;
};

export async function GET() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_PROJECT_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  const phoneNumber = process.env.PHONE_NUMBER!;

  const now = new Date();
  const lookbackMinutes = Number(process.env.WHATSAPP_REMINDER_LOOKBACK_MINUTES ?? 15);
  const dueFrom = new Date(now.getTime() - lookbackMinutes * 60 * 1000);

  const { data: events, error } = await supabase
    .from("events")
    .update({ reminder_whatsapp_sent: true })
    .gte("reminder_whatsapp_at", dueFrom.toISOString())
    .lte("reminder_whatsapp_at", now.toISOString())
    .eq("reminder_whatsapp_sent", false)
    .select();

  if (error) {
    console.error("Supabase error:", error);
    return Response.json({ error: "Database error" }, { status: 500 });
  }

  if (!events?.length) {
    return Response.json({ message: "No reminders due" });
  }

  let sentCount = 0;
  let failedCount = 0;

  for (const event of events as ReminderEvent[]) {
    const sent = await sendWhatsapp(event, phoneNumber);
    if (!sent) {
      failedCount += 1;
      continue;
    }

    const { error: updateError } = await supabase
      .from("events")
      .update({ reminder_whatsapp_sent: true })
      .eq("id", event.id);

    if (updateError) {
      failedCount += 1;
      continue;
    }

    sentCount += 1;
  }

  return Response.json({
    success: true,
    count: sentCount,
    failed: failedCount,
    rule: "event_time_minus_3_hours",
  });
}

async function sendWhatsapp(
  event: ReminderEvent,
  phoneNumber: string
): Promise<boolean> {
  const response = await fetch(
    `https://graph.facebook.com/v18.0/${process.env.PHONE_NUMBER_ID}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: phoneNumber,
        type: "template",
        template: {
          name: "event_reminder", // your approved template
          language: { code: "en_US" },
          components: [
            {
              type: "body",
              parameters: [
                { type: "text", text: event.title },
                { type: "text", text: event.description || "No description" },
                { type: "text", text: event.type },
                { type: "text", text: event.start_time || "Not specified" },
              ],
            },
          ],
        },
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    console.error("WhatsApp API error:", data);
    return false;
  }

  return true;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function formatWhatsappMessage(event: ReminderEvent) {
  return `
 *${event.title}*

📝 Description: ${event.description || "No description"}

📂 Type: ${event.type}
⭐ Priority: ${event.priority}

⏰ Scheduled Time: ${event.start_time || "Not specified"}

Stay sharp 💪
  `.trim();
}