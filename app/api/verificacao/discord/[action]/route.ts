import { NextRequest, NextResponse } from 'next/server';
import {
  COOKIE, COOKIE_OPTIONS, DISCORD_APP, INVITE_TTL, OAUTH_TTL, SESSION_TTL,
  VERIFICATION_API, VERIFICATION_ORIGIN, VERIFICATION_TARGETS,
  discordAuthorization, discordProfile, grantVerifiedRole, nonce, seal, unseal,
  validDiscordInteraction, validateChallenge, verificationConfig,
} from '@/lib/discord-verification';

export const runtime = 'nodejs';
type Context = { params: Promise<{ action: string }> };
const privateHeaders = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' };

function json(body: object, status = 200) {
  return NextResponse.json(body, { status, headers: privateHeaders });
}

function page(error?: string) {
  const location = new URL('/verificacao', VERIFICATION_ORIGIN);
  if (error) location.searchParams.set('erro', error);
  return NextResponse.redirect(location, { status: 303, headers: privateHeaders });
}

function originMatches(request: NextRequest) {
  return request.nextUrl.origin === VERIFICATION_ORIGIN;
}

export async function GET(request: NextRequest, { params }: Context) {
  const { action } = await params;
  if (!originMatches(request)) return json({ error: 'indisponivel' }, 404);
  const key = (verificationConfig('official') ?? verificationConfig('test'))?.key;
  if (!key) return page('indisponivel');

  if (action === 'convite') {
    const token = request.nextUrl.searchParams.get('token');
    const invite = unseal(key, 'invite', token);
    if (!token || !invite) return page('convite');
    if (!verificationConfig(invite.scope)) return page('indisponivel');
    const response = page();
    response.cookies.set(COOKIE.invite, token, { ...COOKIE_OPTIONS, maxAge: INVITE_TTL });
    response.cookies.set(COOKIE.session, '', { ...COOKIE_OPTIONS, maxAge: 0 });
    response.cookies.set(COOKIE.oauth, '', { ...COOKIE_OPTIONS, maxAge: 0 });
    return response;
  }

  const invite = unseal(key, 'invite', request.cookies.get(COOKIE.invite)?.value);
  if (!invite) return page('convite');
  if (!verificationConfig(invite.scope)) return page('indisponivel');

  if (action === 'login') {
    const oauth = { userId: invite.userId, scope: invite.scope, nonce: nonce(), verifier: nonce() };
    const response = NextResponse.redirect(discordAuthorization(oauth), { status: 303, headers: privateHeaders });
    response.cookies.set(COOKIE.oauth, seal(key, 'oauth', oauth, OAUTH_TTL), { ...COOKIE_OPTIONS, maxAge: OAUTH_TTL });
    response.cookies.set(COOKIE.session, '', { ...COOKIE_OPTIONS, maxAge: 0 });
    return response;
  }
  if (action !== 'callback') return json({ error: 'rota' }, 404);

  const query = request.nextUrl.searchParams;
  const oauth = unseal(key, 'oauth', request.cookies.get(COOKIE.oauth)?.value);
  if (!oauth || query.get('state') !== oauth.nonce || oauth.userId !== invite.userId || oauth.scope !== invite.scope) {
    return page('sessao');
  }
  const code = query.get('code');
  let response: NextResponse;
  try {
    if (query.get('error') || !code || code.length > 512) {
      response = page('autorizacao');
    } else {
      const profile = await discordProfile(code, oauth);
      if (!profile || profile === 'wrong-account') {
        response = page(profile === 'wrong-account' ? 'conta' : 'autorizacao');
      } else {
        const session = { userId: oauth.userId, scope: oauth.scope, profile, challenge: nonce(), completed: false };
        response = page();
        response.cookies.set(COOKIE.session, seal(key, 'session', session, SESSION_TTL), { ...COOKIE_OPTIONS, maxAge: SESSION_TTL });
      }
    }
  } catch {
    response = page('indisponivel');
  }
  response.cookies.set(COOKIE.oauth, '', { ...COOKIE_OPTIONS, maxAge: 0 });
  return response;
}

type Interaction = {
  type: number;
  application_id?: string;
  guild_id?: string;
  channel_id?: string;
  data?: { custom_id?: string; component_type?: number };
  member?: { pending?: boolean; user?: { id?: string; bot?: boolean } };
};

async function interactions(request: NextRequest) {
  const body = await request.text();
  const timestamp = request.headers.get('x-signature-timestamp');
  const signature = request.headers.get('x-signature-ed25519');
  if (!validDiscordInteraction(body, timestamp, signature)) return json({ error: 'signature' }, 401);

  let event: Interaction;
  try {
    event = JSON.parse(body) as Interaction;
  } catch {
    return json({ error: 'payload' }, 400);
  }
  if (event.type === 1) return json({ type: 1 });
  if (event.type !== 3 || event.application_id !== DISCORD_APP) return json({ error: 'interaction' }, 400);

  const ephemeral = (content: string) => json({ type: 4, data: { flags: 64, content, allowed_mentions: { parse: [] } } });
  const user = event.member?.user;
  const scope = (['official', 'test'] as const).find(scope => {
    const { guild, channel, button } = VERIFICATION_TARGETS[scope];
    return event.guild_id === guild && event.channel_id === channel && event.data?.custom_id === button;
  });
  if (!scope || event.data?.component_type !== 2 || !user?.id || !/^\d{17,20}$/.test(user.id) || user.bot) {
    return ephemeral('Use o botão no canal de verificação da CNL.');
  }
  if (event.member?.pending) return ephemeral('Aceite as regras do servidor no Discord e depois tente novamente.');
  const config = verificationConfig(scope);
  if (!config) return ephemeral('A verificação está temporariamente indisponível.');
  const url = new URL(`${VERIFICATION_API}/convite`, VERIFICATION_ORIGIN);
  url.searchParams.set('token', seal(config.key, 'invite', { userId: user.id, scope }, INVITE_TTL));
  return json({
    type: 4,
    data: {
      flags: 64,
      content: 'Abra o site da CNL e autorize a mesma conta do Discord. Seu link pessoal expira em 15 minutos.',
      allowed_mentions: { parse: [] },
      components: [{ type: 1, components: [{ type: 2, style: 5, label: 'Abrir a verificação da CNL', url }] }],
    },
  });
}

export async function POST(request: NextRequest, { params }: Context) {
  const { action } = await params;
  if (!originMatches(request)) return json({ error: 'rota' }, 404);
  if (action === 'interacoes') return interactions(request);
  if (action !== 'concluir') return json({ error: 'rota' }, 404);
  if (request.headers.get('origin') !== VERIFICATION_ORIGIN) return json({ error: 'origem' }, 403);

  const key = (verificationConfig('official') ?? verificationConfig('test'))?.key;
  if (!key) return json({ error: 'indisponivel' }, 503);
  const session = unseal(key, 'session', request.cookies.get(COOKIE.session)?.value);
  if (!session) return json({ error: 'sessao' }, 401);
  const config = verificationConfig(session.scope);
  if (!config) return json({ error: 'indisponivel' }, 503);
  if (session.completed) return json({ ok: true });

  try {
    const body = await request.json().catch(() => null);
    const token = body?.token;
    if (typeof token !== 'string' || !token || token.length > 2048 || !await validateChallenge(config, token, session)) {
      return json({ error: 'captcha' }, 422);
    }
    const result = await grantVerifiedRole(config, session.userId);
    if (result === 'not-member') return json({ error: 'servidor' }, 403);
    if (result !== 'granted') return json({ error: 'indisponivel' }, 503);

    const response = json({ ok: true });
    response.cookies.set(
      COOKIE.session, seal(config.key, 'session', { ...session, completed: true }, SESSION_TTL),
      { ...COOKIE_OPTIONS, maxAge: SESSION_TTL },
    );
    response.cookies.set(COOKIE.invite, '', { ...COOKIE_OPTIONS, maxAge: 0 });
    return response;
  } catch {
    return json({ error: 'indisponivel' }, 503);
  }
}
