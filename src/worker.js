// Receives the quote form and emails it to the company inbox.
// Every other address is served straight from the "public" folder.
const clean = (value, max) =>
  String(value ?? '')
    .replace(/\r\n?/g, '\n')
    .trim()
    .slice(0, max);
const line = (value, max) => clean(value, max).replace(/\s+/g, ' ');
const reply = (status, body) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/quote') return env.ASSETS.fetch(request);
    if (request.method !== 'POST') return reply(405, { ok: false });

    // Only accept requests made from this website's own pages
    if (request.headers.get('Origin') !== url.origin) return reply(403, { ok: false });

    let form;
    try {
      const raw = await request.text();
      if (raw.length > 20000) return reply(413, { ok: false });
      form = JSON.parse(raw);
    } catch {
      return reply(400, { ok: false });
    }
    if (!form || typeof form !== 'object') return reply(400, { ok: false });

    // Hidden field that people never see: only spam programs fill it in
    if (form.website) return reply(200, { ok: true });

    const name = line(form.name, 100);
    const email = line(form.email, 150);
    const phone = line(form.phone, 30);
    const message = clean(form.message, 3000);
    const products = (Array.isArray(form.products) ? form.products : [])
      .slice(0, 30)
      .map((p) => line(p, 60))
      .filter(Boolean);
    if (!name || !phone || !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(email) || (!message && !products.length)) {
      return reply(400, { ok: false });
    }

    const text = [
      'New quote request from the website',
      '',
      `Name: ${name}`,
      `Email: ${email}`,
      `Phone: ${phone}`,
      '',
      ...(products.length ? ['Products:', ...products.map((p) => `- ${p}`), ''] : []),
      ...(message ? ['Message:', message] : []),
    ].join('\n');

    // Sent from website@<this website's domain>, unless MAIL_FROM is set in wrangler.jsonc
    const from = env.MAIL_FROM || `website@${url.hostname.replace(/^www\./, '')}`;
    try {
      await env.EMAIL.send({
        to: env.QUOTE_EMAIL,
        from: { email: from, name: 'Jivantta Universal website' },
        replyTo: email, // pressing Reply answers the customer
        subject: `Quote request from ${name}`,
        text,
      });
    } catch (error) {
      console.error('Quote email not sent:', error.code || '', error.message);
      return reply(502, { ok: false });
    }
    return reply(200, { ok: true });
  },
};
