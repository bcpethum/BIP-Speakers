import type { Metadata } from "next";
import Link from "next/link";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

export const metadata: Metadata = {
  title: "Terms of Service | BIP Speakers",
  description: "Read the terms for using the BIP Speakers website and services.",
};

export default function TermsPage() {
  return (
    <>
      <Header />
      <main>
        <section className="container inner-hero legal-hero">
          <p className="section-kicker">INFORMATION</p>
          <h1>Terms of service</h1>
          <p>Last updated: November 28, 2026</p>
        </section>
        <article className="container legal-content">
          <p>
            These terms apply when you browse the BIP Speakers website or contact us about speaker
            parts and repair services. By using the website, you agree to use it lawfully and
            respectfully.
          </p>

          <section>
            <h2>Products and availability</h2>
            <p>
              Product descriptions, photographs, prices, and stock information are provided as a
              guide and may change. We will confirm availability, final pricing, and product
              compatibility with you before accepting an order.
            </p>
          </section>

          <section>
            <h2>Orders and payment</h2>
            <p>
              Orders are discussed directly with us, including through WhatsApp. An enquiry or
              message does not by itself confirm an order. We will confirm the order details,
              payment instructions, and delivery arrangements with you. Where bank transfer is
              arranged, dispatch takes place after payment is verified.
            </p>
          </section>

          <section>
            <h2>Delivery, returns, and repairs</h2>
            <p>
              Delivery options, charges, and estimated timing are confirmed for each order. Contact
              us before returning an item so we can explain the applicable process. Repair scope,
              pricing, and timing will be discussed with you based on the speaker and reported
              problem.
            </p>
            <p>
              These terms do not limit any rights or protections that apply to you under applicable
              law.
            </p>
          </section>

          <section>
            <h2>Website use and external services</h2>
            <p>
              Please do not misuse the website, interfere with its operation, or submit information
              that is unlawful or belongs to someone else without permission. Links to third-party
              services are provided for convenience; those services have their own terms and
              policies.
            </p>
          </section>

          <section>
            <h2>Changes and contact</h2>
            <p>
              We may update these terms as our services change. The latest version will be posted on
              this page. If you have questions, please visit our{" "}
              <Link href="/contact">contact page</Link>.
            </p>
          </section>
        </article>
      </main>
      <Footer />
    </>
  );
}
