"use client";
import { useState, type FormEvent } from "react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { API_URL } from "../../lib/api";
export default function ContactPage() {
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setSending(true);
    setSent(false);
    setError("");

    try {
      const body = Object.fromEntries(new FormData(form));
      const response = await fetch(`${API_URL}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to send your message.");
      setSent(true);
      form.reset();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Unable to send your message.");
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <Header />
      <main>
        <section className="container inner-hero">
          <p className="section-kicker">CONTACT</p>
          <h1>Talk to the team.</h1>
          <p>Message us on WhatsApp or send a note below.</p>
        </section>
        <section className="container form-layout">
          <aside>
            <h2>WhatsApp</h2>
            <p>Fastest for parts and repair questions.</p>
            <h2>Email</h2>
            <p>isharapathum95@gmail.com</p>
            <h2>Location</h2>
            <p>Ragama &amp; Gampaha, Sri Lanka</p>
          </aside>
          <form className="contact-form" onSubmit={submit}>
            {sent && <p className="success" role="status">Your message has been sent.</p>}
            {error && <p className="form-error" role="alert">{error}</p>}
            <label>Name<input name="name" required /></label>
            <label>Phone<input name="phone" required /></label>
            <label>Email<input name="email" type="email" /></label>
            <label>Message<textarea name="message" required /></label>
            <button className="button primary" type="submit" disabled={sending}>
              {sending ? "Sending..." : "Send message"}
            </button>
          </form>
        </section>
      </main>
      <Footer />
    </>
  );
}
