import Link from "next/link";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-main">
        <div className="footer-brand">
          <div className="brand footer-logo"><img className="brand-image" src="/logo_bip.png" alt="" /><strong>BIP Speakers</strong></div>
          <p>Good speakers deserve another listen.</p>
          <p>Speaker parts. Thoughtful repairs. Sound advice.</p>
        </div>
        <div className="footer-links">
          <div><h3>Explore</h3><Link href="/">Home</Link><Link href="/about">About</Link><Link href="/shop">Shop</Link><Link href="/repair">Repair services</Link></div>
          <div><h3>Here to help</h3><Link href="/contact">Contact</Link><Link href="/shop">Fit &amp; compatibility</Link><Link href="/contact">Shipping &amp; returns</Link><Link href="/admin/login">My account</Link></div>
        </div>
      </div>
      <div className="container footer-bottom"><span>© 2027 BIP Speakers</span><div><Link href="/privacy">Privacy policy</Link><Link href="/terms">Terms of service</Link></div></div>
    </footer>
  );
}
