import React from 'react';
import Link from 'next/link';

// trail: [[label, href], ...] where the last entry is the current page
const Breadcrumbs = ({ trail }) => (
  <nav aria-label="Breadcrumb" className="text-[13px] tracking-[0.03em] text-mute">
    <Link href="/" className="hover:text-ink">Home</Link>
    {trail.map(([label, href]) => (
      <React.Fragment key={label}>
        <span aria-hidden="true" className="mx-2">/</span>
        {href ? <Link href={href} className="hover:text-ink">{label}</Link> : <span aria-current="page">{label}</span>}
      </React.Fragment>
    ))}
  </nav>
);

export default Breadcrumbs;
