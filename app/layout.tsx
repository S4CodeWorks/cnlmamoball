import type { Metadata } from 'next';
import { ORGANIZATION_NAME, SITE_NAME } from '@/lib/brand';
import './globals.css';
import './cpm-tokens.css';
import './cpm.css';
import './cpm-feedback.css';
import './cpm-news.css';
import './cpm-club.css';
import './cpm-settings.css';
import '@fontsource/anton/latin-400.css';
import '@fontsource-variable/dm-sans/index.css';
import './caderno.css';

const description = `Acompanhe jogos, resultados, classificação e notícias da ${ORGANIZATION_NAME}.`;

export const metadata: Metadata = {
  metadataBase: new URL('https://cnlmamoball.vercel.app'),
  title: SITE_NAME,
  description,
  openGraph: { title: SITE_NAME, description, siteName: SITE_NAME, type: 'website', locale: 'pt_BR' },
  twitter: { card: 'summary_large_image', title: SITE_NAME, description },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body style={{ margin: 0, background: '#0a0c08' }}>
        {children}
      </body>
    </html>
  );
}
