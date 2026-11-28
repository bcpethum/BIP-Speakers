import type { Metadata } from "next";
import Link from "next/link";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

export const metadata: Metadata = {
  title: "Privacy Policy | BIP Speakers",
  description: "Learn how BIP Speakers handles information submitted through our website.",
};

export default function PrivacyPage() {
  return (
    <>
      <Header />
      <main>
        <section className="container inner-hero legal-hero">
          <p className="section-kicker">PRIVACY</p>
          <h1>Privacy policy</h1>
          <p>Last updated: November 28, 2026</p>
        </section>
        <article className="container legal-content">
          <p>
            BIP Speakers respects your privacy. This policy explains what information we collect when
            you use our website and how we use it.
          </p>

          <section>
            <h2>Information you provide</h2>
            <p>
              When you send us a contact message or repair request, we may collect your name, phone
              number, email address (if provided), and the details you include about your enquiry,
              speaker, or repair.
            </p>
            <p>
              Product orders and questions may be discussed through WhatsApp. Information you send
              through WhatsApp is also subject to WhatsApp&apos;s own privacy policy.
            </p>
          </section>

          <section>
            <h2>How we use your information</h2>
            <ul>
              <li>To respond to enquiries and provide product or repair support.</li>
              <li>To discuss availability, pricing, delivery, and repair requests.</li>
              <li>To maintain records needed to operate our services and meet legal obligations.</li>
            </ul>
          </section>

          <section>
            <h2>Storage and sharing</h2>
            <p>
              Contact and repair request information is stored in our service database and is
              accessible to authorized BIP Speakers administrators. We do not sell your personal
              information. We may share information when needed to provide a service, comply with
              the law, or protect our rights.
            </p>
          </section>

          <section>
            <h2>Retention and your choices</h2>
            <p>
              We keep information for as long as needed to respond to you, provide our services, keep
              appropriate business records, or comply with legal requirements. To ask about or
              request correction or deletion of information you have sent us, contact{" "}
              <a href="mailto:isharapathum95@gmail.com">isharapathum95@gmail.com</a>.
            </p>
          </section>

          <section>
            <h2>Third-party websites</h2>
            <p>
              Our website may link to services such as WhatsApp or Facebook. Their handling of your
              information is governed by their own privacy policies, not this one.
            </p>
          </section>

          <p>
            For other questions, please use our <Link href="/contact">contact page</Link>.
          </p>
        </article>
      </main>
      <Footer />
    </>
  );
}
