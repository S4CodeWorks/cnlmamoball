import { VerificationScreen } from './VerificationScreen';
import { cookies } from 'next/headers';
import {
  COOKIE, VERIFICATION_API, unseal, verificationConfig,
} from '@/lib/discord-verification';

const messages: Record<string, string> = {
  autorizacao: 'A autorização com o Discord não foi concluída. Tente novamente.',
  conta: 'Autorize com a mesma conta que abriu o link no Discord.',
  convite: 'O link pessoal expirou. Abra um novo link no canal de verificação.',
  indisponivel: 'A verificação está indisponível agora. Tente novamente mais tarde.',
  sessao: 'Sua sessão expirou. Abra um novo link no canal de verificação.',
};

export default async function VerificationPage({ searchParams }: {
  searchParams: Promise<{ erro?: string | string[] }>;
}) {
  const { erro } = await searchParams;
  const error = typeof erro === 'string' && Object.hasOwn(messages, erro) ? messages[erro] : undefined;
  const official = verificationConfig('official');
  const test = verificationConfig('test');
  const baseConfig = official ?? test;
  if (!baseConfig) return <VerificationScreen />;

  const jar = await cookies();
  const invite = unseal(baseConfig.key, 'invite', jar.get(COOKIE.invite)?.value);
  const session = unseal(baseConfig.key, 'session', jar.get(COOKIE.session)?.value);
  const scope = invite?.scope ?? session?.scope ?? (official ? 'official' : 'test');
  const config = scope === 'official' ? official : test;
  if (!config) return <VerificationScreen />;

  const { guild, channel, returnChannel, action } = config.target;
  const guildUrl = `https://discord.com/channels/${guild}`;

  return <VerificationScreen live={{
    loginUrl: invite ? `${VERIFICATION_API}/login` : null,
    completeUrl: `${VERIFICATION_API}/concluir`,
    channelUrl: `${guildUrl}/${channel}`,
    returnUrl: `${guildUrl}/${returnChannel}`,
    official: scope === 'official',
    siteKey: config.siteKey,
    action,
    challenge: session?.challenge,
    profile: session?.profile,
    completed: session?.completed,
    error,
  }} />;
}
