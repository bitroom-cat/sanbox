import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/components/ThemeProvider';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Meridian — Incident Triage Dashboard',
  description:
    'Autonomous incident triage that reads the footprints a bug leaves in version history.',
  verification: {
    google: 'd7duJSMqgRVK2GToC-PHtxy3eGbF3vFml_738NXmsRo',
  },
  icons: {
    icon: '/brand/meridian-icon.svg',
    apple: '/brand/meridian-icon.svg',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-canvas text-primary font-sans antialiased selection:bg-accent/20 selection:text-accent" suppressHydrationWarning>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
