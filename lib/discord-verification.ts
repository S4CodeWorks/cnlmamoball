import {
  createCipheriv, createDecipheriv, createHash, createPublicKey, randomBytes, verify,
} from 'node:crypto';

export const DISCORD_APP = '1579179349129568388';
export const VERIFICATION_ORIGIN = 'https://cnlmamoball.vercel.app';
export const VERIFICATION_API = '/api/verificacao/discord';
export const OAUTH_CALLBACK = `${VERIFICATION_ORIGIN}${VERIFICATION_API}/callback`;

export const VERIFICATION_TARGETS = {
  official: {
    guild: '1578957236389150880',
    channel: '1578960569866780803',
    returnChannel: '1578967127640121344',
    button: 'cnl-verificacao-oficial-v1',
    action: 'cnl_discord_official',
    roleName: '「✅」Verificado',
    pendingRoleName: 'Unverified',
  },
  test: {
    guild: '1579636390751248477',
    channel: '1579636537275191376',
    returnChannel: '1579636537275191376',
    button: 'cnl-verificacao-teste-v1',
    action: 'cnl_discord_test',
    roleName: 'Verificado · Teste CNL',
    pendingRoleName: 'Não verificado · Teste CNL',
  },
} as const;
export type VerificationScope = keyof typeof VERIFICATION_TARGETS;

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
type Invite = { userId: string; scope: VerificationScope };
type OAuth = Invite & { nonce: string; verifier: string };
type Session = Invite & { profile: TestProfile; challenge: string; completed: boolean };
type Tickets = { invite: Invite; oauth: OAuth; session: Session };

export function verificationConfig(scope: VerificationScope) {
  const target = VERIFICATION_TARGETS[scope];
  const official = scope === 'official';
  const enabled = official ? process.env.CNL_DISCORD_OFFICIAL_ENABLED : process.env.CNL_DISCORD_VERIFICATION_ENABLED;
  if (enabled !== '1') return null;
  const key = Buffer.from(process.env.CNL_DISCORD_SESSION_KEY || '', 'base64url');
  const role = official ? '1578958853696000010' : process.env.CNL_DISCORD_TEST_ROLE_ID || '';
  const pendingRole = official ? '1578976883935289446' : process.env.CNL_DISCORD_TEST_PENDING_ROLE_ID || '';
  const botToken = process.env.CNL_DISCORD_BOT_TOKEN;
  const siteKey = process.env.CNL_DISCORD_TURNSTILE_SITE_KEY;
  const secret = process.env.CNL_DISCORD_TURNSTILE_SECRET;
  if (key.length !== 32 || !snowflake.test(role) || role === target.guild || !botToken || !siteKey || !secret) return null;
  if (pendingRole && (!snowflake.test(pendingRole) || pendingRole === role || pendingRole === target.guild)) return null;
  if (siteKey.startsWith('1x') || siteKey.startsWith('2x') || siteKey.startsWith('3x') || secret.startsWith('1x') || secret.startsWith('2x') || secret.startsWith('3x')) return null;
  return { target, key, role, pendingRole, botToken, siteKey, secret };
}

export function nonce() {
  return randomBytes(32).toString('base64url');
}

export function seal<K extends keyof Tickets>(key: Buffer, purpose: K, value: Tickets[K], ttl: number) {
  // Test links can outlive a deploy. Official links must never be accepted by the test-only code.
  const prefix = value.scope === 'official' ? 'o.' : '';
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  cipher.setAAD(Buffer.from(`cnl-verification:${purpose}:${prefix}v1`));
  const data = Buffer.concat([
    cipher.update(JSON.stringify({ ...value, exp: Date.now() + ttl * 1000 })),
    cipher.final(),
  ]);
  return prefix + Buffer.concat([iv, cipher.getAuthTag(), data]).toString('base64url');
}

export function unseal<K extends keyof Tickets>(key: Buffer, purpose: K, token?: string | null): Tickets[K] | null {
  if (!token || token.length > 2048 || !/^(o\.)?[a-zA-Z0-9_-]+$/.test(token)) return null;
  const prefix = token.startsWith('o.') ? 'o.' : '';
  const scope = prefix ? 'official' : 'test';
  const encoded = token.slice(prefix.length);
  try {
    const raw = Buffer.from(encoded, 'base64url');
    if (raw.length <= 28 || raw.toString('base64url') !== encoded) return null;
    const decipher = createDecipheriv('aes-256-gcm', key, raw.subarray(0, 12));
    decipher.setAAD(Buffer.from(`cnl-verification:${purpose}:${prefix}v1`));
    decipher.setAuthTag(raw.subarray(12, 28));
    const payload = JSON.parse(Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString());
    return payload.exp > Date.now() && snowflake.test(payload.userId) ? { ...payload, scope } : null;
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
    && check.action === config.target.action
    && check.cdata === session.challenge;
}

function guildFetch(config: Config, path: string, init?: RequestInit) {
  return fetch(`${discord}/guilds/${config.target.guild}/${path}`, {
    ...init,
    headers: { Authorization: `Bot ${config.botToken}`, ...init?.headers },
    cache: 'no-store',
    signal: AbortSignal.timeout(7000),
  });
}

type GuildRole = { id: string; name: string; permissions: string; managed: boolean };

function isVerificationRole(roles: GuildRole[], id: string, name: string) {
  return roles.some(role => role.id === id && role.name === name && role.permissions === '0' && !role.managed);
}

async function changeRole(config: Config, userId: string, role: string, method: 'PUT' | 'DELETE') {
  const response = await guildFetch(config, `members/${userId}/roles/${role}`, {
    method,
    headers: { 'X-Audit-Log-Reason': `CNL Discord verification (${config.target.action})` },
  });
  return response.status === 204;
}

export async function grantVerifiedRole(config: Config, userId: string) {
  const [roles, member] = await Promise.all([
    guildFetch(config, 'roles'),
    guildFetch(config, `members/${userId}`),
  ]);
  if (member.status === 404) return 'not-member';
  if (!roles.ok || !member.ok) return 'unavailable';
  const guildRoles = await roles.json() as GuildRole[];
  if (!isVerificationRole(guildRoles, config.role, config.target.roleName)) return 'unavailable';
  if (config.pendingRole && !isVerificationRole(guildRoles, config.pendingRole, config.target.pendingRoleName)) return 'unavailable';
  const target = await member.json() as { pending?: boolean; user?: { id: string; bot?: boolean }; roles?: string[] };
  if (target.pending || target.user?.id !== userId || target.user.bot) return 'not-member';
  const memberRoles = target.roles ?? [];
  if (!memberRoles.includes(config.role) && !await changeRole(config, userId, config.role, 'PUT')) {
    return 'unavailable';
  }
  // Grant first so a failed verification never removes the member's existing role.
  if (memberRoles.includes(config.pendingRole) && !await changeRole(config, userId, config.pendingRole, 'DELETE')) {
    return 'unavailable';
  }
  return 'granted';
}
