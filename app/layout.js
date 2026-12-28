import { Suspense } from 'react';
import { Marcellus, Outfit } from 'next/font/google';
import './globals.css';
import Providers from './providers';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Toaster from '@/components/Toaster';

const body = Outfit({ subsets: ['latin'], variable: '--font-body' });
const logo = Marcellus({ subsets: ['latin'], weight: '400', variable: '--font-logo' });

export const metadata = {
  title: {
    default: 'Itwar Bazaar',
    template: '%s | Itwar Bazaar',
  },
  description: 'Clothing, shoes, bags and accessories for women and men. Free shipping on every order.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${body.variable} ${logo.variable}`}>
      <body>
        <Providers>
          <div className="flex min-h-screen flex-col">
            <Suspense fallback={<div className="h-[66px]" />}>
              <Navbar />
            </Suspense>
            <p className="caps bg-ink py-[7px] text-center text-white">Free shipping on every order</p>
            <main className="flex-1 pb-24">{children}</main>
            <Footer />
          </div>
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
