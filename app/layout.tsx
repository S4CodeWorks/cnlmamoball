import type { Metadata } from 'next';
import { ORGANIZATION_NAME, SITE_NAME } from '@/lib/brand';
import './globals.css';
import './cpm-tokens.css';
import './cpm.css';
import './cpm-feedback.css';
import './cpm-news.css';
import './cpm-club.css';
import './cpm-settings.css';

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
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Roboto+Flex:opsz,wght@8..144,300..900&family=Geist:wght@300..800&family=Geist+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body style={{ margin: 0, background: '#0a0c08' }}>
        {children}
      </body>
    </html>
  );
}
