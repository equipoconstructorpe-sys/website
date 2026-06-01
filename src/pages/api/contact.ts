import type { APIRoute } from 'astro';
import { Resend } from 'resend';
import { env } from 'cloudflare:workers';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json() as {
      nombre: string;
      email: string;
      empresa?: string;
      mensaje: string;
    };

    const { nombre, email, empresa, mensaje } = body;

    if (!nombre?.trim() || !email?.trim() || !mensaje?.trim()) {
      return new Response(JSON.stringify({ error: 'Campos requeridos faltantes.' }), { status: 400 });
    }

    // Read secrets/vars from the Cloudflare Workers runtime env. In production
    // these come from the dashboard (Settings → Variables and Secrets); in local
    // `astro dev` they come from `.dev.vars` via the platformProxy. Unlike
    // `import.meta.env`, these are never inlined into the build output.
    const apiKey = env.RESEND_API_KEY;
    const mailTo = env.MAIL_TO;

    if (!apiKey) {
      console.error('Missing RESEND_API_KEY env var');
      return new Response(JSON.stringify({ error: 'Configuración del servidor incompleta.' }), { status: 500 });
    }
    if (!mailTo) {
      console.error('Missing MAIL_TO env var');
      return new Response(JSON.stringify({ error: 'Configuración del servidor incompleta.' }), { status: 500 });
    }

    const resend = new Resend(apiKey);

    const { error } = await resend.emails.send({
      from: env.MAIL_FROM || 'Equipo Constructor <onboarding@resend.dev>',
      to: [mailTo],
      replyTo: email,
      subject: `Nuevo contacto — ${nombre}`,
      html: `
        <div style="font-family:system-ui,sans-serif;max-width:600px;margin:0 auto;background:#f8f7f4;padding:32px;border-radius:8px">
          <div style="background:#1a1a1a;color:#fff;padding:20px 24px;border-radius:6px;margin-bottom:24px">
            <h2 style="margin:0;font-size:18px;font-weight:600">Equipo Constructor Perú — Nuevo mensaje</h2>
          </div>
          <table style="width:100%;border-collapse:collapse">
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid #e5e5e5;color:#666;font-size:13px;width:90px">Nombre</td>
              <td style="padding:10px 0;border-bottom:1px solid #e5e5e5;font-weight:500">${esc(nombre)}</td>
            </tr>
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid #e5e5e5;color:#666;font-size:13px">Correo</td>
              <td style="padding:10px 0;border-bottom:1px solid #e5e5e5">
                <a href="mailto:${esc(email)}" style="color:#1a1a1a">${esc(email)}</a>
              </td>
            </tr>
            ${empresa?.trim() ? `
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid #e5e5e5;color:#666;font-size:13px">Empresa</td>
              <td style="padding:10px 0;border-bottom:1px solid #e5e5e5">${esc(empresa)}</td>
            </tr>` : ''}
            <tr>
              <td style="padding:10px 0;color:#666;font-size:13px;vertical-align:top">Mensaje</td>
              <td style="padding:10px 0">${esc(mensaje).replace(/\n/g, '<br>')}</td>
            </tr>
          </table>
        </div>
      `,
    });

    if (error) {
      console.error('Resend error:', JSON.stringify(error));
      return new Response(JSON.stringify({ error: `Resend: ${error.message}` }), { status: 500 });
    }

    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('Contact API error:', msg);
    return new Response(JSON.stringify({ error: msg }), { status: 500 });
  }
};

function esc(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
