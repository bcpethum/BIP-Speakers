"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { apiGet, whatsappUrl } from "../lib/api";
import type { HeroImage, Product } from "../types";

export default function HomePage() {
  const [heroes, setHeroes] = useState<HeroImage[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [heroIndex, setHeroIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([apiGet<HeroImage[]>("/hero-images"), apiGet<Product[]>("/products")])
      .then(([heroData, productData]) => { setHeroes(heroData); setProducts(productData.slice(0, 3)); })
      .catch(() => setError("Unable to load products. Please try again."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (heroes.length < 2) return;
    const timer = window.setInterval(() => setHeroIndex((current) => (current + 1) % heroes.length), 5000);
    return () => window.clearInterval(timer);
  }, [heroes]);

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
            {heroes.length > 0 ? (
              <AnimatePresence mode="wait">
                <motion.img key={heroes[heroIndex]?.id} src={heroes[heroIndex]?.url} alt={heroes[heroIndex]?.altText} initial={{ opacity: 0, scale: 1.02 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.8 }} />
              </AnimatePresence>
            ) : <div className="hero-empty" aria-label="Speaker image loading">Loading speaker image...</div>}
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
                    <Link href={`/products/${product.slug}`} className="product-image"><img src={product.image} alt={product.name} /></Link>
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
      </main>
      <Footer />
    </>
  );
}
