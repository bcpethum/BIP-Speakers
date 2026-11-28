"use client";
import { useEffect,useState } from "react";
import Link from "next/link";
import { API_URL } from "../../../lib/api";
export default function AdminOrders(){const [items,setItems]=useState<any[]>([]);useEffect(()=>{const token=localStorage.getItem("bip_admin_token");if(!token){window.location.href="/admin/login";return;}fetch(`${API_URL}/admin/repairs`,{headers:{Authorization:`Bearer ${token}`}}).then(r=>r.json()).then(b=>setItems(b.data||[]));},[]);return <main className="admin-simple"><div className="admin-top"><h1>Orders &amp; Repairs</h1><Link className="button outline" href="/admin">Dashboard</Link></div><div className="admin-table"><div><strong>Name</strong><strong>Phone</strong><strong>Speaker</strong><strong>Status</strong></div>{items.map(i=><div key={i.id}><span>{i.name}</span><span>{i.phone}</span><span>{i.speakerModel}</span><span>{i.status}</span></div>)}</div></main>}
