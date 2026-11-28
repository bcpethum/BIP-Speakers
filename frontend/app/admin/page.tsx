"use client";
import { useEffect,useState } from "react";
import Link from "next/link";
import { API_URL } from "../../lib/api";

export default function AdminDashboard(){
 const [stats,setStats]=useState<Record<string,number>|null>(null);
 useEffect(()=>{const token=localStorage.getItem("bip_admin_token");if(!token){window.location.href="/admin/login";return;}fetch(`${API_URL}/admin/dashboard`,{headers:{Authorization:`Bearer ${token}`}}).then(r=>{if(r.status===401){window.location.href="/admin/login";throw new Error("Unauthorized")}return r.json()}).then(b=>setStats(b.data)).catch(()=>{});},[]);
 const items=[["Products","/admin/products","products"],["Orders","/admin/orders","pendingOrders"],["Repairs","/admin/orders","repairs"],["Messages","/admin/orders","messages"],["Settings","/admin/settings","products"]];
 return <main className="admin-shell"><aside className="admin-sidebar"><div className="brand"><span className="brand-mark"><span/></span><strong>BIP Speakers</strong></div><nav>{items.map(([label,href])=><Link href={href} key={label}>{label}</Link>)}</nav></aside><section className="admin-main"><div className="admin-top"><h1>Dashboard</h1><button onClick={()=>{localStorage.removeItem("bip_admin_token");window.location.href="/admin/login"}}>Log out</button></div><div className="stat-grid">{stats?[
 ["Total Products",stats.products],["Active Products",stats.activeProducts],["Pending Orders",stats.pendingOrders],["Repair Requests",stats.repairs],["Messages",stats.messages]
 ].map(([label,value])=><article key={String(label)}><span>{String(value)}</span><p>{String(label)}</p></article>):<p>Loading dashboard...</p>}</div></section></main>
}
