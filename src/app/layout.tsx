import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'TypingPlatform Admin Console',
  description: 'Premium administrative system for monitoring user progress, typing speeds, and course catalog structures.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-slate-950 text-slate-50 antialiased min-h-screen flex flex-col font-sans select-none">
        {children}
      </body>
    </html>
  );
}
