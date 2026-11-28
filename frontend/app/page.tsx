"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { apiGet, productImageUrl, whatsappUrl } from "../lib/api";
import type { Product } from "../types";

const heroImages = [
  { src: "/Speaker_Coil.jpg", alt: "Speaker coil" },
  { src: "/Speaker_Cone.jpg", alt: "Speaker cone" },
  { src: "/Speaker_Spider.jpg", alt: "Speaker spider" },
];

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [heroIndex, setHeroIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiGet<Product[]>("/products")
      .then((productData) => setProducts(productData.slice(0, 3)))
      .catch(() => setError("Unable to load products. Please try again."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setHeroIndex((current) => (current + 1) % heroImages.length), 5000);
    return () => window.clearInterval(timer);
  }, []);

  const orderMessage = (product: Product) =>
    `Hello BIP Speakers,\n\nI would like to order:\n\nProduct: ${product.name}\nPrice: ${product.currency} ${product.price.toFixed(2)}\n\nPlease confirm availability.`;
  const heroDescription = "ඔබට අවශ්‍ය සියලුම speaker parts මෙහිදී ලබා ගත හැකිය. ඔබගේ කැඩුණු Speaker අපට ලබා දී වගකීමක් සහිතව Repair කර ලබා ගත හැකිය.";

  return (
    <>
      <Header />
      <main>
        <section className="container hero">
          <motion.div className="hero-copy" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }}>
            <p className="eyebrow">BUILT FOR SOUND. TRUSTED BY TECHNICIANS.</p>
            <h1><span>Speaker parts</span><br />and repair,<br />Made simple.</h1>
            <div className="hero-description-window" lang="si">
              <p className="hero-description-track" aria-hidden="true"><span>{heroDescription}</span><span>{heroDescription}</span></p>
              <p className="visually-hidden">{heroDescription}</p>
            </div>
            <div className="button-row"><Link className="button primary" href="#shop">Shop parts <ArrowUpRight size={15} /></Link><Link className="button outline" href="/repair">Book a repair</Link></div>
          </motion.div>
          <motion.div className="hero-image-wrap" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.65 }}>
            <AnimatePresence mode="sync">
              <motion.img key={heroImages[heroIndex].src} src={heroImages[heroIndex].src} alt={heroImages[heroIndex].alt} initial={{ opacity: 0, scale: 1.03 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.99 }} transition={{ duration: 1, ease: "easeInOut" }} />
            </AnimatePresence>
          </motion.div>
        </section>

        <section className="container trusted">
          <p>TRUSTED BY</p>
          <div className="trusted-grid">
            {[["A","Acoustic Lab"],["S","Studio Pro"],["H","HiFi Works"],["C","Crossover Co"],["T","Tweeter Tech"],["D","Driver Depot"]].map(([letter, name]) => (
              <div className="trusted-item" key={name}><span>{letter}</span><small>{name}</small></div>
            ))}
          </div>
        </section>

        <section className="container order-section">
          <p className="section-kicker">HOW TO ORDER</p>
          <h2>Three easy steps.</h2>
          <p className="section-subtitle">Like sending a message to a friend who runs the shop.</p>
          <div className="order-grid">
            {[
              ["01","Message us","Send the part name and size on WhatsApp. We confirm the price and stock."],
              ["02","Pay by bank transfer","We send our bank details. Pay, then send us the slip on WhatsApp."],
              ["03","We deliver","After we check your payment, we pack the part and send it to your door."],
            ].map(([num,title,text]) => (
              <motion.article className="order-card" key={num} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}><span className="number-circle">{num.slice(-1)}</span><h3>{title}</h3><p>{text}</p></motion.article>
            ))}
          </div>
        </section>

        <section className="shop-section" id="shop">
          <div className="container">
            <h2>Shop Speaker Parts</h2>
            <p className="section-subtitle">A curated selection of popular replacements with clear specs and verified fit guidance.</p>
            {loading && <p className="status">Loading products...</p>}
            {error && <p className="status">{error}</p>}
            {!loading && !error && products.length === 0 && <p className="status">No speaker parts available right now.</p>}
            {products.length > 0 && (
              <div className="product-grid">
                {products.map((product) => (
                  <motion.article className="product-card" key={product.id} whileHover={{ y: -5 }}>
                    <Link href={`/products/${product.slug}`} className="product-image"><img src={productImageUrl(product.image)} alt={product.name} /></Link>
                    <h3><Link href={`/products/${product.slug}`}>{product.name}</Link></h3>
                    <p>{product.shortDescription}</p>
                    <strong>{product.currency} {product.price.toFixed(2)}</strong>
                    <a className="order-button" href={whatsappUrl(orderMessage(product))} target="_blank" rel="noreferrer">Order now</a>
                  </motion.article>
                ))}
              </div>
            )}
            <Link className="view-all" href="/shop">View All Parts <ArrowUpRight size={14} /></Link>
          </div>
        </section>

        <section className="container works-section">
          <h2>How it works</h2>
          <p className="section-subtitle">A simple four-step path from symptom to solution.</p>
          <div className="works-grid">
            {[
              ["01","Find your part","Search by size, model or symptom."],
              ["02","Check compatibility","Compare impedance, colour and mounting."],
              ["03","Order or book repair","Buy the part or start a repair assessment."],
              ["04","Delivered and supported","Get the part or the repaired speaker back."],
            ].map(([num,title,text]) => (
              <motion.article key={num} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}><small>{num}</small><h3>{title}</h3><p>{text}</p></motion.article>
            ))}
          </div>
        </section>

        <section className="container cta-section">
          <p className="section-kicker">NEED HELP?</p>
          <h2>Have a speaker that needs love?</h2>
          <p>Find the right part or talk to the team about a repair.</p>
          <div className="button-row centered"><Link className="button primary" href="#shop">Shop parts</Link><Link className="button outline" href="/contact">Contact us</Link></div>
        </section>

        <section className="connect-section">
          <div className="container">
            <p className="section-kicker">LET'S TALK SOUND</p>
            <h2>Connect with us</h2>
            <p className="section-subtitle">Follow us on Facebook or message us on WhatsApp.</p>
            <div className="connect-buttons">
              <a className="connect-button facebook-button" href="https://web.facebook.com/profile.php?id=61572231243080" target="_blank" rel="noreferrer">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.6 1.6-1.6h1.7V3.1c-.3 0-1.4-.1-2.7-.1-2.7 0-4.5 1.6-4.5 4.6v2h-3v3.2h3V21h3.9Z" /></svg>
                <span>Facebook</span>
              </a>
              <a className="connect-button whatsapp-connect-button" href={whatsappUrl()} target="_blank" rel="noreferrer">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.04 2a9.82 9.82 0 0 0-8.36 15l-1.3 4.75 4.86-1.27A9.9 9.9 0 1 0 12.04 2Zm0 17.96a8.1 8.1 0 0 1-4.13-1.13l-.3-.18-2.88.75.77-2.8-.2-.3a8.08 8.08 0 1 1 6.74 3.66Zm4.44-6.06c-.24-.12-1.43-.7-1.65-.78-.22-.08-.38-.12-.54.12-.16.24-.62.78-.76.94-.14.16-.28.18-.52.06-.24-.12-1.02-.38-1.95-1.2-.72-.64-1.2-1.43-1.34-1.67-.14-.24-.02-.37.1-.49.1-.1.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.3-.74-1.78-.2-.47-.4-.4-.54-.4h-.46c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2s.86 2.32.98 2.48c.12.16 1.69 2.58 4.09 3.62.57.25 1.01.4 1.36.51.57.18 1.09.15 1.5.09.46-.07 1.43-.58 1.63-1.14.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.46-.28Z" /></svg>
                <span>WhatsApp&nbsp; 071 204 8683</span>
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
