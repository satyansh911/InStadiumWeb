"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import clsx from "clsx";

const LINKS = [
  { href: "/stadiums", label: "Stadiums" },
  { href: "/sports", label: "Sports" },
  { href: "/about", label: "About" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav
      className={clsx(
        "fixed top-0 left-0 w-full z-9999 bg-rose text-blush py-5 transition-shadow duration-500",
        isScrolled && "shadow-xl shadow-rose/20"
      )}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-between">
        <Link
          href="/"
          className="font-sans text-lg tracking-widest uppercase font-bold transition-opacity duration-200 hover:opacity-70 flex items-center gap-2"
        >
          <span className="bg-blush text-rose px-2 py-0.5 rounded italic">In</span>Stadium
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center space-x-12 text-[11px] tracking-[0.25em] font-sans uppercase">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={clsx("nav-link", isActive(link.href) && "font-bold")}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          className="md:hidden transition-transform duration-200 active:scale-90"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <div
        className={clsx(
          "md:hidden absolute top-full left-0 w-full bg-rose text-blush overflow-hidden transition-all duration-400 ease-in-out",
          menuOpen ? "max-h-80 opacity-100" : "max-h-0 opacity-0"
        )}
      >
        <div className="p-6 flex flex-col space-y-6 text-sm font-sans tracking-[0.2em] uppercase border-t border-blush/10 shadow-xl">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} onClick={() => setMenuOpen(false)} className="nav-link">
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
