import Link from 'next/link';
import { CATEGORIES, categoryHref } from '@/lib/categories';

const Footer = () => (
  <footer className="gutter flex flex-wrap items-baseline justify-between gap-x-10 gap-y-5 border-t border-line py-8">
    <p className="font-logo text-lg uppercase">Itwar Bazaar</p>
    <nav aria-label="Categories" className="flex flex-wrap gap-x-7 gap-y-3">
      {CATEGORIES.map((category) => (
        <Link key={category} href={categoryHref(category)} className="caps text-mute hover:text-ink">{category}</Link>
      ))}
    </nav>
  </footer>
);

export default Footer;
