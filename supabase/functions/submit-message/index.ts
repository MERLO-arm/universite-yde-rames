// Supabase Edge Function (Deno runtime) — Hardened public contact & admissions intake
// Deployed with `verify_jwt = false` (see supabase/config.toml)
//
// Required Edge Function Secrets (configure via `supabase secrets set`):
//   SUPABASE_URL
//   SUPABASE_SERVICE_ROLE_KEY
//   TURNSTILE_SECRET_KEY
//   IP_HASH_SALT
//   NOTIFY_EMAIL_TO
//   NOTIFY_EMAIL_FROM
//   ALLOWED_ORIGIN (e.g. https://universite.example.cm)
//
// Email transport:
//   Primary: Resend API (`RESEND_API_KEY`)
//   Fallback: SMTP via nodemailer (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`)

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';
import { z } from 'https://esm.sh/zod@3.24.2';

const RATE_LIMIT_WINDOW_MINUTES = 15;
const RATE_LIMIT_MAX_REQUESTS = 5;

const payloadSchema = z.object({
  kind: z.enum(['contact', 'admission']),
  full_name: z.string().trim().min(2, 'Nom complet requis (2 caractères min.)').max(160),
  email: z.string().trim().email('Adresse e-mail invalide').max(254),
  phone: z.string().trim().max(40).optional().default(''),
  subject: z.string().trim().min(2, 'Objet requis').max(200),
  program_interest: z.string().trim().max(200).optional().default(''),
  message: z.string().trim().min(10, 'Message trop court (10 caractères min.)').max(5000),
  turnstileToken: z.string().trim().optional().default(''),
  honeypot: z.string().optional().default(''),
});

function getAllowedOrigins(): string[] {
  const raw = (Deno.env.get('ALLOWED_ORIGIN') || Deno.env.get('SITE_URL') || '').trim();
  if (!raw) return [];
  return raw
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter((origin) => origin.length > 0 && origin !== '*');
}

function buildCorsHeaders(allowedOrigin: string | null): HeadersInit {
  const headers: Record<string, string> = {
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin',
  };
  if (allowedOrigin) {
    headers['Access-Control-Allow-Origin'] = allowedOrigin;
  }
  return headers;
}

function jsonResponse(body: Record<string, unknown>, status: number, corsHeaders: HeadersInit): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function getClientIp(req: Request): string | null {
  const cfIp = req.headers.get('cf-connecting-ip')?.trim();
  if (cfIp) return cfIp;
  const realIp = req.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;
  const xff = req.headers.get('x-forwarded-for');
  if (xff) {
    const first = xff.split(',')[0]?.trim();
    if (first) return first;
  }
  return null;
}

async function verifyTurnstile(token: string, clientIp: string): Promise<boolean> {
  const secret = (Deno.env.get('TURNSTILE_SECRET_KEY') || '').trim();
  if (!secret) {
    // Fail closed in production if Turnstile secret is missing
    return false;
  }
  if (!token) return false;

  const form = new URLSearchParams();
  form.set('secret', secret);
  form.set('response', token);
  if (clientIp) {
    form.set('remoteip', clientIp);
  }

  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form.toString(),
  });
  if (!res.ok) return false;
  const data = (await res.json()) as { success?: boolean };
  return Boolean(data.success);
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

async function sendNotificationEmail(msg: z.infer<typeof payloadSchema>): Promise<{ sent: boolean; provider: string }> {
  const to = (Deno.env.get('NOTIFY_EMAIL_TO') || '').trim();
  const from = (Deno.env.get('NOTIFY_EMAIL_FROM') || '').trim();
  if (!to || !from) {
    return { sent: false, provider: 'unconfigured' };
  }

  const kindLabel = msg.kind === 'admission' ? 'Admissions' : 'Contact';
  const subject = `[Portail Universitaire · ${kindLabel}] ${msg.subject}`;
  const textBody = [
    `Nouvelle demande (${kindLabel})`,
    `Nom : ${msg.full_name}`,
    `E-mail : ${msg.email}`,
    msg.phone ? `Téléphone : ${msg.phone}` : null,
    msg.program_interest ? `Formation envisagée : ${msg.program_interest}` : null,
    `Objet : ${msg.subject}`,
    '',
    msg.message,
  ]
    .filter(Boolean)
    .join('\n');

  const htmlBody = `
    <div style="font-family: Georgia, serif; color: #0B1D3A; max-width: 600px;">
      <h2 style="border-bottom: 2px solid #B8924A; padding-bottom: 8px;">
        Nouvelle demande — ${escapeHtml(kindLabel)}
      </h2>
      <p><strong>Nom :</strong> ${escapeHtml(msg.full_name)}</p>
      <p><strong>E-mail :</strong> ${escapeHtml(msg.email)}</p>
      ${msg.phone ? `<p><strong>Téléphone :</strong> ${escapeHtml(msg.phone)}</p>` : ''}
      ${msg.program_interest ? `<p><strong>Formation :</strong> ${escapeHtml(msg.program_interest)}</p>` : ''}
      <p><strong>Objet :</strong> ${escapeHtml(msg.subject)}</p>
      <hr style="border: 0; border-top: 1px solid #ddd; margin: 16px 0;" />
      <p style="white-space: pre-line; font-family: sans-serif; color: #222;">${escapeHtml(msg.message)}</p>
    </div>
  `;

  // 1. Primary transport: Resend API
  const resendKey = (Deno.env.get('RESEND_API_KEY') || '').trim();
  if (resendKey) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: [to],
          reply_to: msg.email,
          subject,
          text: textBody,
          html: htmlBody,
        }),
      });
      if (res.ok) {
        return { sent: true, provider: 'resend' };
      }
    } catch {
      // Fall through to SMTP fallback
    }
  }

  // 2. Fallback transport: SMTP via nodemailer (npm specifier supported by Supabase Edge Runtime)
  const smtpHost = (Deno.env.get('SMTP_HOST') || '').trim();
  const smtpPort = Number(Deno.env.get('SMTP_PORT') || '587');
  const smtpUser = (Deno.env.get('SMTP_USER') || '').trim();
  const smtpPass = (Deno.env.get('SMTP_PASS') || '').trim();

  if (smtpHost) {
    const nodemailer = await import('npm:nodemailer@6.9.16');
    const transporter = nodemailer.default.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      ...(smtpUser && smtpPass ? { auth: { user: smtpUser, pass: smtpPass } } : {}),
    });
    await transporter.sendMail({
      from,
      to,
      replyTo: msg.email,
      subject,
      text: textBody,
      html: htmlBody,
    });
    return { sent: true, provider: 'smtp' };
  }

  return { sent: false, provider: 'none' };
}

Deno.serve(async (req: Request) => {
  const allowedOrigins = getAllowedOrigins();
  if (allowedOrigins.length === 0) {
    return jsonResponse({ error: 'Configuration CORS serveur incomplète.' }, 500, buildCorsHeaders(null));
  }

  const reqOrigin = (req.headers.get('origin') || '').trim().replace(/\/+$/, '');
  const matchedOrigin = reqOrigin && allowedOrigins.includes(reqOrigin) ? reqOrigin : null;
  if (!matchedOrigin) {
    return jsonResponse({ error: 'Origine non autorisée.' }, 403, buildCorsHeaders(null));
  }

  const corsHeaders = buildCorsHeaders(matchedOrigin);

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Méthode HTTP non autorisée.' }, 405, corsHeaders);
  }

  const salt = (Deno.env.get('IP_HASH_SALT') || '').trim();
  const supabaseUrl = (Deno.env.get('SUPABASE_URL') || '').trim();
  const serviceRoleKey = (Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '').trim();
  if (!salt || !supabaseUrl || !serviceRoleKey) {
    return jsonResponse({ error: 'Configuration serveur incomplète.' }, 500, corsHeaders);
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return jsonResponse({ error: 'Corps JSON invalide.' }, 400, corsHeaders);
  }

  const parsed = payloadSchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstErr = parsed.error.issues[0]?.message || 'Données du formulaire invalides.';
    return jsonResponse({ error: firstErr }, 400, corsHeaders);
  }

  const input = parsed.data;

  // Honeypot anti-bot check (silent reject)
  if (input.honeypot && input.honeypot.trim().length > 0) {
    return jsonResponse({ error: 'Requête rejetée.' }, 400, corsHeaders);
  }

  const clientIp = getClientIp(req);
  if (!clientIp) {
    return jsonResponse({ error: 'Origine réseau client introuvable.' }, 400, corsHeaders);
  }

  // Verify Cloudflare Turnstile challenge
  const turnstileOk = await verifyTurnstile(input.turnstileToken, clientIp);
  if (!turnstileOk) {
    return jsonResponse(
      { error: 'La vérification anti-spam a échoué. Veuillez actualiser le contrôle et réessayer.' },
      400,
      corsHeaders
    );
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Rate limit per salted IP hash (max 5 submissions / 15 minutes)
  const ipHash = await sha256Hex(`${salt}:${clientIp}`);
  const windowStartIso = new Date(Date.now() - RATE_LIMIT_WINDOW_MINUTES * 60 * 1000).toISOString();

  const { count, error: countErr } = await adminClient
    .from('contact_messages')
    .select('id', { count: 'exact', head: true })
    .eq('ip_hash', ipHash)
    .gte('created_at', windowStartIso);

  if (countErr) {
    return jsonResponse({ error: 'Erreur lors de la vérification du débit.' }, 500, corsHeaders);
  }

  if ((count ?? 0) >= RATE_LIMIT_MAX_REQUESTS) {
    return jsonResponse(
      { error: 'Trop de demandes envoyées récemment. Veuillez patienter 15 minutes avant de réessayer.' },
      429,
      corsHeaders
    );
  }

  // Insert into Postgres (service_role bypasses anon RLS block safely after validation)
  const { data: inserted, error: insertErr } = await adminClient
    .from('contact_messages')
    .insert({
      kind: input.kind,
      full_name: input.full_name,
      email: input.email,
      phone: input.phone,
      subject: input.subject,
      program_interest: input.program_interest,
      message: input.message,
      ip_hash: ipHash,
    })
    .select('id')
    .single();

  if (insertErr || !inserted) {
    return jsonResponse({ error: 'Impossible d’enregistrer votre message pour le moment.' }, 500, corsHeaders);
  }

  // Best-effort email notification (message is already persisted in DB)
  let emailDelivered = false;
  try {
    const mailResult = await sendNotificationEmail(input);
    emailDelivered = mailResult.sent;
  } catch {
    emailDelivered = false;
  }

  return jsonResponse({ ok: true, id: inserted.id, notified: emailDelivered }, 201, corsHeaders);
});
