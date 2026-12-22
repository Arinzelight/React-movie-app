import Link from "next/link";
import { SITE } from "@/config/config";

export const metadata = {
  title: "Contact",
  description: `How to contact the ${SITE.name} team.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <article className="legalPage">
      <h1>Contact us</h1>
      <p>
        We&apos;d love to hear from you, whether it&apos;s feedback, a bug
        report, a data correction or a business enquiry.
      </p>

      <h2>Email</h2>
      <p>
        <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>
        <br />
        We usually reply within 2 business days.
      </p>

      <h2>Copyright concerns</h2>
      <p>
        If you believe content on this site infringes your copyright, please
        follow the process on our <Link href="/dmca">DMCA / Copyright</Link>{" "}
        page so we can act quickly.
      </p>

      <h2>Incorrect movie or TV information?</h2>
      <p>
        Titles, synopses, cast and images come from The Movie Database (TMDB).
        Corrections made on{" "}
        <a href="https://www.themoviedb.org" target="_blank" rel="noopener noreferrer">
          themoviedb.org
        </a>{" "}
        appear here automatically, usually within a day.
      </p>
    </article>
  );
}
