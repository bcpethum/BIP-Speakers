"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import { apiGet, productImageUrl, whatsappUrl } from "../../../lib/api";
import type { Product } from "../../../types";

export default function ProductPage() {
 const params=useParams<{slug:string}>(); const [product,setProduct]=useState<Product|null>(null); const [error,setError]=useState("");
 useEffect(()=>{apiGet<Product>(`/products/slug/${params.slug}`).then(setProduct).catch(()=>setError("Unable to load this product."));},[params.slug]);
 if(error)return <><Header/><main className="container inner-status"><p>{error}</p></main><Footer/></>;
 if(!product)return <><Header/><main className="container inner-status"><p>Loading product...</p></main><Footer/></>;
 const message=`Hello BIP Speakers,\n\nI would like to order:\n\nProduct: ${product.name}\nPrice: ${product.currency} ${product.price.toFixed(2)}\n\nPlease confirm availability.`;
 return <><Header/><main><section className="container product-detail"><div className="detail-gallery"><img src={productImageUrl(product.image)} alt={product.name}/></div><div className="detail-copy"><p className="section-kicker">{product.category}</p><h1>{product.name}</h1><strong className="detail-price">{product.currency} {product.price.toFixed(2)}</strong><p>{product.description}</p><p className="stock">{product.stock>0?"In stock":"Out of stock"}</p><a className="button primary" href={whatsappUrl(message)} target="_blank" rel="noreferrer">Order on WhatsApp</a></div></section></main><Footer/></>;
}
