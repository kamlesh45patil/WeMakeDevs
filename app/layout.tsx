import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'ScrapeGuard — Self-Healing Web Data Monitor',
  description: 'Automated self-healing web scrapers powered by Bright Data Scraper Studio & Claude AI incident explanations.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#090d16] text-slate-100 min-h-screen flex flex-col antialiased selection:bg-emerald-500/30 selection:text-emerald-200">
        <Navbar />
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>
        <footer className="border-t border-slate-850 bg-[#070a11] py-8 text-center text-xs text-slate-500">
          <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-400">ScrapeGuard</span>
              <span>•</span>
              <span>Built for Into the Scrape-Verse Hackathon (Bright Data / WeMakeDevs)</span>
            </div>
            <div className="flex items-center gap-4 text-slate-400">
              <span>Next.js 14</span>
              <span>•</span>
              <span>Bright Data Scraper Studio</span>
              <span>•</span>
              <span>Claude 3.5 Sonnet</span>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
