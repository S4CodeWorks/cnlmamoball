import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './verificacao.css';

export const metadata: Metadata = {
  title: 'Verificação do Discord | CNL MamoBall',
  description: 'Verificação do Discord da Confederação Nacional de MamoBall.',
  robots: { index: false, follow: false },
};

export default function VerificationLayout({ children }: { children: ReactNode }) {
  return children;
}
