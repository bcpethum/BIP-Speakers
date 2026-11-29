import Header from "../../components/Header";
import Footer from "../../components/Footer";
import Link from "next/link";

const googleMapsUrl = "https://maps.app.goo.gl/a4vgDUNEVUFLnCC88?g_st=iw";
const googleMapsEmbedUrl =
  "https://www.google.com/maps?output=embed&q=BIP+Speaker+Repair%2C+1%2F10%2C+GODAGEDARA%2C+MUDUNGODA%2C+Gampaha+11000";
const googleReviews = [
  {
    author: "NUWAN DEVINDA",
    text: "Great service! Friendly staff, good workmanship, and reasonable prices.",
  },
  {
    author: "Ravihara Senevirathna",
    text: "I have recently repaired my speaker, excellent customer service and recommend for anyone who's looking for a reliable service.",
  },
  {
    author: "Avishka Theekshana",
    text: "Quality work 💯",
  },
];

export default function AboutPage() {
  return (
    <>
      <Header />
      <main>
        <section className="container inner-hero about-sinhala about-hero" lang="si">
          <p className="section-kicker">ABOUT BIP SPEAKERS</p>
          <h1>BIP Speaker - සියලුම වර්ගයේ Speaker අලුත්වැඩියා සේවා</h1>
          <p className="about-sinhala-copy">
            BIP Speaker වෙතින් සියලුම වර්ගයේ Speaker අලුත්වැඩියා කිරීමේ සේවාවන් ලබාගත හැකිය. Vehicle Door Speakers, Car Audio Speakers, Home Audio Speakers, Multimedia Speakers ඇතුළු විවිධ වර්ගයේ Speakers අලුත්වැඩියා කරනු ලැබේ.
          </p>
          <p className="about-sinhala-copy">
            Speaker එකේ ශබ්දය අඩු වීම, ශබ්දය කැඩි කැඩි ඇසීම, අනවශ්‍ය ශබ්ද ඇති වීම හෝ Speaker එක ක්‍රියා නොකිරීම වැනි ගැටලු සඳහා අලුත්වැඩියා සේවා ලබාදෙමු.
          </p>
          <p className="about-sinhala-copy">
            ඔබගේ Speaker එකේ ගැටලුව හඳුනාගෙන, නැවත හොඳ ශබ්ද තත්ත්වයක් ලබාගැනීමට සහාය වීම අපගේ අරමුණයි.
          </p>
          <p className="about-sinhala-cta">
            <Link className="button primary" href="/contact">
              ඔබගේ සියලුම Speaker Repair අවශ්‍යතා සඳහා BIP Speaker සමඟ අදම සම්බන්ධ වන්න!
            </Link>
          </p>
        </section>
        <section className="container inner-cards about-cards">
          <article>
            <span className="about-card-number" aria-hidden="true">01</span>
            <h2>Speaker parts</h2>
            <p>From drivers and voice coils to crossovers and cables, we help you source the right component.</p>
          </article>
          <article>
            <span className="about-card-number" aria-hidden="true">02</span>
            <h2>Repair service</h2>
            <p>Share your speaker model and symptoms. Our team will assess the issue and recommend a practical repair.</p>
          </article>
          <article>
            <span className="about-card-number" aria-hidden="true">03</span>
            <h2>Clear guidance</h2>
            <p>Friendly, knowledgeable support from part selection through delivery.</p>
          </article>
        </section>
        <section className="container google-reviews about-reviews" aria-labelledby="google-reviews-title">
          <div className="google-reviews-header">
            <div>
              <p className="section-kicker">CUSTOMER REVIEWS</p>
              <h2 id="google-reviews-title">Find us on Google</h2>
            </div>
            <a className="google-reviews-link" href={googleMapsUrl} target="_blank" rel="noreferrer">
              View reviews on Google Maps <span aria-hidden="true">↗</span>
            </a>
          </div>
          <div className="google-maps-embed">
            <iframe
              src={googleMapsEmbedUrl}
              title="BIP Speaker Repair on Google Maps"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
          <div className="google-review-grid">
            {googleReviews.map((review) => (
              <article className="google-review-card" key={review.author}>
                <span className="google-review-stars" aria-label="5 out of 5 stars">★★★★★</span>
                <p>“{review.text}”</p>
                <span className="google-review-author">{review.author}</span>
                <span className="google-review-source">Google review</span>
              </article>
            ))}
          </div>
          <p className="google-reviews-note">
            <a href={googleMapsUrl} target="_blank" rel="noreferrer">See all reviews on Google Maps</a>.
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}
