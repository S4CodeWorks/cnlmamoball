import {
  createCipheriv, createDecipheriv, createHash, createPublicKey, randomBytes, verify,
} from 'node:crypto';

export const DISCORD_APP = '1579179349129568388';
export const TEST_GUILD = '1579636390751248477';
export const TEST_CHANNEL = '1579636537275191376';
export const TEST_CHANNEL_URL = `https://discord.com/channels/${TEST_GUILD}/${TEST_CHANNEL}`;
export const VERIFICATION_ORIGIN = 'https://cnlmamoball.vercel.app';
export const VERIFICATION_API = '/api/verificacao/discord';
export const OAUTH_CALLBACK = `${VERIFICATION_ORIGIN}${VERIFICATION_API}/callback`;
export const TURNSTILE_ACTION = 'cnl_discord_test';
export const PANEL_BUTTON = 'cnl-verificacao-teste-v1';
export const TEST_ROLE_NAME = 'Verificado · Teste CNL';
export const TEST_PENDING_ROLE_NAME = 'Não verificado · Teste CNL';

const appPublicKey = createPublicKey({
  key: Buffer.from('302a300506032b6570032100262d9d8247e69b88f4c051d0fefd9ebfc6e208d220d7f216967de887981a8965', 'hex'),
  format: 'der',
  type: 'spki',
});
const discord = 'https://discord.com/api/v10';
const snowflake = /^\d{17,20}$/;
const avatarHash = /^(a_)?[a-f\d]{32}$/;
export const COOKIE = {
  invite: '__Host-cnl-dv-invite',
  oauth: '__Host-cnl-dv-oauth',
  session: '__Host-cnl-dv-session',
} as const;

export const COOKIE_OPTIONS = { httpOnly: true, secure: true, sameSite: 'lax', path: '/' } as const;
export const INVITE_TTL = 15 * 60;
export const OAUTH_TTL = 10 * 60;
export const SESSION_TTL = 15 * 60;

export type TestProfile = { name: string; avatar: string };
type Invite = { userId: string };
type OAuth = Invite & { nonce: string; verifier: string };
type Session = Invite & { profile: TestProfile; challenge: string; completed: boolean };
type Tickets = { invite: Invite; oauth: OAuth; session: Session };

export function verificationConfig() {
  if (process.env.CNL_DISCORD_VERIFICATION_ENABLED !== '1') return null;
  const key = Buffer.from(process.env.CNL_DISCORD_SESSION_KEY || '', 'base64url');
  const role = process.env.CNL_DISCORD_TEST_ROLE_ID || '';
  const pendingRole = process.env.CNL_DISCORD_TEST_PENDING_ROLE_ID || '';
  const botToken = process.env.CNL_DISCORD_BOT_TOKEN;
  const siteKey = process.env.CNL_DISCORD_TURNSTILE_SITE_KEY;
  const secret = process.env.CNL_DISCORD_TURNSTILE_SECRET;
  if (key.length !== 32 || !snowflake.test(role) || role === TEST_GUILD || !botToken || !siteKey || !secret) return null;
  if (pendingRole && (!snowflake.test(pendingRole) || pendingRole === role || pendingRole === TEST_GUILD)) return null;
  if (siteKey.startsWith('1x') || siteKey.startsWith('2x') || siteKey.startsWith('3x') || secret.startsWith('1x') || secret.startsWith('2x') || secret.startsWith('3x')) return null;
  return { key, role, pendingRole, botToken, siteKey, secret };
}

export function nonce() {
  return randomBytes(32).toString('base64url');
}

export function seal<K extends keyof Tickets>(key: Buffer, purpose: K, value: Tickets[K], ttl: number) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  cipher.setAAD(Buffer.from(`cnl-verification:${purpose}:v1`));
  const data = Buffer.concat([
    cipher.update(JSON.stringify({ ...value, exp: Date.now() + ttl * 1000 })),
    cipher.final(),
  ]);
  return Buffer.concat([iv, cipher.getAuthTag(), data]).toString('base64url');
}

export function unseal<K extends keyof Tickets>(key: Buffer, purpose: K, token?: string | null): Tickets[K] | null {
  if (!token || token.length > 2048 || !/^[a-zA-Z0-9_-]+$/.test(token)) return null;
  try {
    const raw = Buffer.from(token, 'base64url');
    if (raw.length <= 28 || raw.toString('base64url') !== token) return null;
    const decipher = createDecipheriv('aes-256-gcm', key, raw.subarray(0, 12));
    decipher.setAAD(Buffer.from(`cnl-verification:${purpose}:v1`));
    decipher.setAuthTag(raw.subarray(12, 28));
    const payload = JSON.parse(Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString());
    return payload.exp > Date.now() && snowflake.test(payload.userId) ? payload : null;
  } catch {
    return null;
  }
}

export function validDiscordInteraction(raw: string, timestamp: string | null, signature: string | null) {
  if (!timestamp || !/^\d{10}$/.test(timestamp) || Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return false;
  if (!signature || !/^[a-f0-9]{128}$/i.test(signature)) return false;
  return verify(null, Buffer.from(timestamp + raw), appPublicKey, Buffer.from(signature, 'hex'));
}

export function discordAuthorization(oauth: OAuth) {
  const url = new URL('https://discord.com/oauth2/authorize');
  url.search = new URLSearchParams({
    client_id: DISCORD_APP,
    response_type: 'code',
    scope: 'identify',
    redirect_uri: OAUTH_CALLBACK,
    state: oauth.nonce,
    code_challenge: createHash('sha256').update(oauth.verifier).digest('base64url'),
    code_challenge_method: 'S256',
    prompt: 'consent',
  }).toString();
  return url;
}

export async function discordProfile(code: string, oauth: OAuth): Promise<TestProfile | 'wrong-account' | null> {
  const exchange = await fetch(`${discord}/oauth2/token`, {
    method: 'POST',
    body: new URLSearchParams({
      client_id: DISCORD_APP,
      grant_type: 'authorization_code',
      code,
      code_verifier: oauth.verifier,
      redirect_uri: OAUTH_CALLBACK,
    }),
    signal: AbortSignal.timeout(7000),
    cache: 'no-store',
  });
  if (!exchange.ok) return null;
  const { access_token: token } = await exchange.json() as { access_token?: string };
  if (!token) return null;
  const response = await fetch(`${discord}/users/@me`, {
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(7000),
    cache: 'no-store',
  });
  if (!response.ok) return null;
  const user = await response.json() as { id: string; username: string; avatar: string | null; bot?: boolean };
  if (user.id !== oauth.userId || user.bot || typeof user.username !== 'string') return 'wrong-account';
  const avatar = user.avatar && avatarHash.test(user.avatar)
    ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=128`
    : `https://cdn.discordapp.com/embed/avatars/${(BigInt(user.id) >> BigInt(22)) % BigInt(6)}.png`;
  return { name: `@${user.username}`, avatar };
}

type Config = NonNullable<ReturnType<typeof verificationConfig>>;

export async function validateChallenge(config: Config, token: string, session: Session) {
  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: new URLSearchParams({ secret: config.secret, response: token }),
    signal: AbortSignal.timeout(7000),
    cache: 'no-store',
  });
  if (!response.ok) return false;
  const check = await response.json();
  return check.success === true
    && check.hostname === new URL(VERIFICATION_ORIGIN).hostname
    && check.action === TURNSTILE_ACTION
    && check.cdata === session.challenge;
}

function guildFetch(config: Config, path: string, init?: RequestInit) {
  return fetch(`${discord}/guilds/${TEST_GUILD}/${path}`, {
    ...init,
    headers: { Authorization: `Bot ${config.botToken}`, ...init?.headers },
    cache: 'no-store',
    signal: AbortSignal.timeout(7000),
  });
}

type GuildRole = { id: string; name: string; permissions: string; managed: boolean };

function isTestRole(roles: GuildRole[], id: string, name: string) {
  return roles.some(role => role.id === id && role.name === name && role.permissions === '0' && !role.managed);
}

async function changeTestRole(config: Config, userId: string, role: string, method: 'PUT' | 'DELETE') {
  const response = await guildFetch(config, `members/${userId}/roles/${role}`, {
    method,
    headers: { 'X-Audit-Log-Reason': 'CNL Discord verification test' },
  });
  return response.status === 204;
}

export async function grantTestRole(config: Config, userId: string) {
  const [roles, member] = await Promise.all([
    guildFetch(config, 'roles'),
    guildFetch(config, `members/${userId}`),
  ]);
  if (member.status === 404) return 'not-member';
  if (!roles.ok || !member.ok) return 'unavailable';
  const guildRoles = await roles.json() as GuildRole[];
  if (!isTestRole(guildRoles, config.role, TEST_ROLE_NAME)) return 'unavailable';
  if (config.pendingRole && !isTestRole(guildRoles, config.pendingRole, TEST_PENDING_ROLE_NAME)) return 'unavailable';
  const target = await member.json() as { pending?: boolean; user?: { id: string; bot?: boolean }; roles?: string[] };
  if (target.pending || target.user?.id !== userId || target.user.bot) return 'not-member';
  const memberRoles = target.roles ?? [];
  if (!memberRoles.includes(config.role) && !await changeTestRole(config, userId, config.role, 'PUT')) {
    return 'unavailable';
  }
  // Grant first so a failed verification never removes the member's existing role.
  if (memberRoles.includes(config.pendingRole) && !await changeTestRole(config, userId, config.pendingRole, 'DELETE')) {
    return 'unavailable';
  }
  return 'granted';
}
