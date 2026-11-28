"use client";

import { Home, Info, Mail, MessageCircle, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { whatsappUrl } from "../lib/api";

export default function Header() {
  const pathname = usePathname();
  const [isCompact, setIsCompact] = useState(false);
  const items = [
    { label: "Home", href: "/", icon: Home },
    { label: "About", href: "/about", icon: Info },
    { label: "Shop", href: "/shop", icon: ShoppingBag },
    { label: "Contact Us", href: "/contact", icon: Mail },
  ];
  const isActive = (href: string) =>
    pathname === href || (href === "/shop" && pathname.startsWith("/products/"));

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
          {items.map(({ label, href }) => (
            <Link key={href} href={href} className={isActive(href) ? "nav-active" : ""}>{label}</Link>
        ))}
        </nav>
        <div className="header-actions">
          <a className="whatsapp-button" href={whatsappUrl()} target="_blank" rel="noreferrer" aria-label="Chat with us on WhatsApp">
            <MessageCircle size={20} aria-hidden="true" /> <span className="whatsapp-label">WhatsApp</span>
          </a>
        </div>
      </div>
      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        {items.map(({ label, href, icon: Icon }) => (
          <Link key={href} href={href} className={isActive(href) ? "nav-active" : ""} aria-current={isActive(href) ? "page" : undefined}>
            <Icon size={20} aria-hidden="true" />
            <span>{label}</span>
          </Link>
          ))}
      </nav>
    </header>
  );
}
