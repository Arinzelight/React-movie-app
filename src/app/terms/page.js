import Link from "next/link";
import { SITE } from "@/config/config";

export const metadata = {
  title: "Terms of Use",
  description: `The terms that apply when you use ${SITE.name}.`,
  alternates: { canonical: "/terms" },
};

const UPDATED = "December 22, 2026";

export default function TermsPage() {
  return (
    <article className="legalPage">
      <h1>Terms of Use</h1>
      <p className="legalPage__updated">Last updated: {UPDATED}</p>

      <p>
        By using {SITE.name} (&quot;the site&quot;) you agree to these terms. If
        you don&apos;t agree, please don&apos;t use the site.
      </p>

      <h2>What the site provides</h2>
      <p>
        {SITE.name} is an information service about movies and TV series. We
        show metadata, images, trailers and streaming availability supplied by
        third parties. We do not host, sell or distribute copyrighted films or
        episodes. The only video files available through the site are
        public-domain or Creative Commons works hosted by the Internet Archive.
      </p>

      <h2>Acceptable use</h2>
      <ul>
        <li>Don&apos;t use the site for anything unlawful.</li>
        <li>
          Don&apos;t scrape, overload or try to disrupt the site or its API
          endpoints.
        </li>
        <li>
          Don&apos;t use the site to find or distribute infringing copies of
          copyrighted works.
        </li>
      </ul>

      <h2>Third-party services and content</h2>
      <p>
        Data comes from TMDB and JustWatch, trailers from YouTube, and free films
        from the Internet Archive. We aren&apos;t responsible for their accuracy,
        availability or content, or for the websites of streaming services we
        link to. Availability and prices change often, so always check the
        provider.
      </p>

      <h2>Free films</h2>
      <p>
        Licenses for free films are provided by their uploaders to the Internet
        Archive. We filter for public-domain and Creative Commons items, but you
        are responsible for checking a film&apos;s license before reusing it,
        especially commercially.
      </p>

      <h2>Intellectual property</h2>
      <p>
        Movie and TV titles, images and trademarks belong to their respective
        owners. To report infringing material, see our{" "}
        <Link href="/dmca">DMCA / Copyright</Link> page.
      </p>

      <h2>Disclaimer and liability</h2>
      <p>
        The site is provided &quot;as is&quot; without warranties of any kind. To
        the extent permitted by law, we are not liable for any loss arising from
        your use of the site.
      </p>

      <h2>Changes</h2>
      <p>
        We may update these terms. Continued use after changes are posted means
        you accept the updated terms.
      </p>

      <h2>Contact</h2>
      <p>
        <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>
      </p>
    </article>
  );
}
