"use client";
import { useEffect, useState } from "react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { apiGet, productImageUrl, whatsappUrl } from "../../lib/api";
import type { Product } from "../../types";
import Link from "next/link";

export default function ShopPage() {
  const [products,setProducts]=useState<Product[]>([]);
  const [search,setSearch]=useState("");
  const [category,setCategory]=useState("All");
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  useEffect(()=>{apiGet<Product[]>("/products").then(setProducts).catch(()=>setError("Unable to load products. Please try again.")).finally(()=>setLoading(false));},[]);
  const categories=["All",...Array.from(new Set(products.map(p=>p.category)))];
  const filtered=products.filter(p=>(category==="All"||p.category===category)&&p.name.toLowerCase().includes(search.toLowerCase()));
  return <><Header/><main><section className="shop-page container"><p className="section-kicker">PARTS &amp; COMPONENTS</p><h1>Shop Speaker Parts</h1><div className="shop-tools"><input aria-label="Search products" placeholder="Search speaker parts..." value={search} onChange={e=>setSearch(e.target.value)} /><select aria-label="Category" value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select></div>{loading&&<p className="status">Loading products...</p>}{error&&<p className="status">{error}</p>}{!loading&&!error&&filtered.length===0&&<p className="status">No speaker parts available right now.</p>}{filtered.length>0&&<div className="product-grid shop-grid">{filtered.map(p=><article className="product-card" key={p.id}><Link href={`/products/${p.slug}`} className="product-image"><img src={productImageUrl(p.image)} alt={p.name}/></Link><h3><Link href={`/products/${p.slug}`}>{p.name}</Link></h3><p>{p.shortDescription}</p><strong>{p.currency} {p.price.toFixed(2)}</strong><a className="order-button" href={whatsappUrl(`Hello BIP Speakers,\n\nI would like to order:\nProduct: ${p.name}\nPrice: ${p.currency} ${p.price.toFixed(2)}\nPlease confirm availability.`)} target="_blank" rel="noreferrer">Order now</a></article>)}</div>}</section></main><Footer/></>;
}
