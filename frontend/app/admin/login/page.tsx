"use client";
import { useState } from "react";
import { API_URL } from "../../../lib/api";

export default function AdminLogin(){
 const [error,setError]=useState("");
 async function submit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();setError("");
  const body=Object.fromEntries(new FormData(e.currentTarget));
  const response=await fetch(`${API_URL}/auth/login`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
  const data=await response.json();
  if(!response.ok)return setError(data.message||"Unable to login");
  localStorage.setItem("bip_admin_token",data.data.token);
  window.location.href="/admin";
 }
 return <main className="login-page"><form className="login-card" onSubmit={submit}><div className="brand"><span className="brand-mark"><span/></span><strong>BIP Speakers</strong></div><h1>Admin login</h1>{error&&<p className="login-error">{error}</p>}<label>Email<input name="email" type="email" required/></label><label>Password<input name="password" type="password" required/></label><button className="button primary" type="submit">Sign in</button></form></main>
}
