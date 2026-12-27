declare const Deno: {
    serve(handler: (request: Request) => Promise<Response>): void;
    env: { get(name: string): string | undefined };
};

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const jsonResponse = (body: Record<string, string>, status = 200) =>
    new Response(JSON.stringify(body), {
        status,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
}[character] ?? character));

Deno.serve(async (request) => {
    if (request.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders });
    }

    if (request.method !== 'POST') {
        return jsonResponse({ error: 'Method not allowed.' }, 405);
    }

    let payload: { name?: unknown; email?: unknown; message?: unknown };
    try {
        payload = await request.json();
    } catch {
        return jsonResponse({ error: 'Invalid request.' }, 400);
    }

    const name = typeof payload.name === 'string' ? payload.name.trim() : '';
    const email = typeof payload.email === 'string' ? payload.email.trim() : '';
    const message = typeof payload.message === 'string' ? payload.message.trim() : '';

    if (!name || name.length > 100 || !message || message.length > 5000 ||
        email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return jsonResponse({ error: 'Please provide a valid name, email, and message.' }, 400);
    }

    const apiKey = Deno.env.get('RESEND_API_KEY');
    const fromEmail = Deno.env.get('CONTACT_FROM_EMAIL');
    if (!apiKey || !fromEmail) {
        console.error('Missing RESEND_API_KEY or CONTACT_FROM_EMAIL secret.');
        return jsonResponse({ error: 'Email service is not configured.' }, 500);
    }

    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeMessage = escapeHtml(message).replace(/\r?\n/g, '<br>');
    const delivery = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            from: fromEmail,
            to: ['deepsarkhel5@gmail.com'],
            reply_to: email,
            subject: `Portfolio contact from ${name}`,
            text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
            html: `<p><strong>Name:</strong> ${safeName}</p><p><strong>Email:</strong> ${safeEmail}</p><p>${safeMessage}</p>`,
        }),
    });

    if (!delivery.ok) {
        console.error('Resend delivery failed:', await delivery.text());
        return jsonResponse({ error: 'Message delivery failed.' }, 502);
    }

    return jsonResponse({ message: 'Message sent.' });
});