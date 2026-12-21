"use client";

import { Link, usePathname } from "@/i18n/navigation";

/** A page inside a section marks the section: `page` is only for the page itself. */
function current(pathname: string, href: string) {
  if (pathname === href) return "page";
  return href !== "/" && pathname.startsWith(`${href}/`) ? "true" : undefined;
}

export function SiteNav({
  label,
  items,
}: {
  label: string;
  items: { href: string; text: string }[];
}) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className="flex gap-x-3 sm:gap-x-5">
      {items.map(({ href, text }) => (
        <Link
          key={href}
          href={href}
          aria-current={current(pathname, href)}
          className="nav-link"
        >
          {text}
        </Link>
      ))}
    </nav>
  );
}
