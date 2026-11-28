"use client";

import { Menu, MessageCircle, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { whatsappUrl } from "../lib/api";

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [isCompact, setIsCompact] = useState(false);
  const items = [
    ["Home", "/"],
    ["About", "/about"],
    ["Shop", "/shop"],
    ["Contact Us", "/contact"],
  ];

  useEffect(() => {
    const updateHeader = () => setIsCompact(window.scrollY > 40);
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
    return () => window.removeEventListener("scroll", updateHeader);
  }, []);

  return (
    <header className={`site-header${isCompact ? " is-compact" : ""}`}>
      <div className="nav-shell">
        <Link href="/" className="brand" aria-label="BIP Speakers home">
          <img className="brand-image" src="/logo_bip.png" alt="" />
          <strong>BIP Speakers</strong>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {items.map(([label, href]) => (
            <Link key={href} href={href} className={pathname === href ? "nav-active" : ""}>{label}</Link>
          ))}
        </nav>
        <div className="header-actions">
          <a className="whatsapp-button" href={whatsappUrl()} target="_blank" rel="noreferrer">
            <MessageCircle size={20} aria-hidden="true" /> WhatsApp
          </a>
          <button className="menu-button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle menu">
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          {items.map(([label, href]) => (
            <Link key={href} href={href} onClick={() => setOpen(false)}>{label}</Link>
          ))}
        </nav>
      )}
    </header>
  );
}
