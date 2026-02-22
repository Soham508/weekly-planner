export async function POST() {
    const phoneNumber = process.env.PHONE_NUMBER;
    const phoneNumberId = process.env.PHONE_NUMBER_ID;
    const whatsappToken = process.env.WHATSAPP_TOKEN;

    if (!phoneNumber || !phoneNumberId || !whatsappToken) {
        return Response.json(
            { error: 'Missing PHONE_NUMBER, PHONE_NUMBER_ID, or WHATSAPP_TOKEN in environment.' },
            { status: 500 }
        );
    }

    const now = new Date();
    const istTime = now.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

    const response = await fetch(
        `https://graph.facebook.com/v18.0/${phoneNumberId}/messages`,
        {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${whatsappToken}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                "messaging_product": "whatsapp",
                "to": "919511759042",
                "type": "template",
                "template": {
                    "name": "hello_world",
                    "language": {
                        "code": "en_US"
                    }
                }
            }),
        }
    );

    const data = await response.json();

    if (!response.ok) {
        return Response.json(
            { error: data?.error?.message ?? 'WhatsApp API request failed.' },
            { status: response.status }
        );
    }

    return Response.json({ success: true, data });
}
