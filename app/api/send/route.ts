export async function POST(req: Request) {
  const body = await req.json();

  const response = await fetch(
    `https://graph.facebook.com/v18.0/${process.env.PHONE_NUMBER_ID}/messages`,
    {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.WHATSAPP_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: body.to,
        type: "text",
        text: { body: body.message },
      }),
    }
  );

  const data = await response.json();
  return Response.json(data);
}