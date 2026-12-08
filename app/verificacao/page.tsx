import { VerificationScreen } from './VerificationScreen';
import { cookies } from 'next/headers';
import {
  COOKIE, TEST_CHANNEL_URL, TURNSTILE_ACTION, VERIFICATION_API, unseal, verificationConfig,
} from '@/lib/discord-verification';

const messages: Record<string, string> = {
  autorizacao: 'A autorização com o Discord não foi concluída. Tente novamente.',
  conta: 'Autorize com a mesma conta que abriu o link no canal de testes.',
  convite: 'O link pessoal expirou. Abra um novo link no canal de testes.',
  indisponivel: 'A verificação está indisponível agora. Tente novamente mais tarde.',
  sessao: 'Sua sessão expirou. Abra um novo link no canal de testes.',
};

export default async function VerificationPage({ searchParams }: {
  searchParams: Promise<{ erro?: string | string[] }>;
}) {
  const { erro } = await searchParams;
  const error = typeof erro === 'string' && Object.hasOwn(messages, erro) ? messages[erro] : undefined;
  const config = verificationConfig();
  if (!config) return <VerificationScreen />;

  const jar = await cookies();
  const invite = unseal(config.key, 'invite', jar.get(COOKIE.invite)?.value);
  const session = unseal(config.key, 'session', jar.get(COOKIE.session)?.value);
  return <VerificationScreen live={{
    loginUrl: invite ? `${VERIFICATION_API}/login` : null,
    completeUrl: `${VERIFICATION_API}/concluir`,
    channelUrl: TEST_CHANNEL_URL,
    siteKey: config.siteKey,
    action: TURNSTILE_ACTION,
    challenge: session?.challenge,
    profile: session?.profile,
    completed: session?.completed,
    error,
  }} />;
}
