import { SITE } from "@/config/config";

export const metadata = {
  title: "DMCA / Copyright Policy",
  description: `How to report copyright infringement to ${SITE.name}.`,
  alternates: { canonical: "/dmca" },
};

export default function DmcaPage() {
  return (
    <article className="legalPage">
      <h1>DMCA / Copyright Policy</h1>

      <p>
        {SITE.name} respects intellectual property rights. We do not host or
        link to pirated copies of movies or TV shows. Film and series
        information and images are provided by The Movie Database (TMDB). Free
        films are public-domain or Creative Commons works hosted by the Internet
        Archive.
      </p>

      <h2>Reporting infringement</h2>
      <p>
        If you believe material on this site infringes your copyright, send a
        notice to{" "}
        <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a> including:
      </p>
      <ol>
        <li>Your physical or electronic signature.</li>
        <li>Identification of the copyrighted work you claim is infringed.</li>
        <li>
          The URL(s) on our site of the material you want removed, with enough
          detail for us to find it.
        </li>
        <li>Your name, address, telephone number and email address.</li>
        <li>
          A statement that you have a good-faith belief that the use is not
          authorized by the copyright owner, its agent or the law.
        </li>
        <li>
          A statement, under penalty of perjury, that the information in your
          notice is accurate and that you are the copyright owner or authorized
          to act on the owner&apos;s behalf.
        </li>
      </ol>

      <h2>What happens next</h2>
      <p>
        We review valid notices promptly and remove or disable access to the
        material where appropriate. For free films, we also exclude the item
        from our listings and recommend you notify the{" "}
        <a
          href="https://help.archive.org/help/rights/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Internet Archive
        </a>
        , which hosts the file. For images or metadata, you can also contact{" "}
        <a href="https://www.themoviedb.org" target="_blank" rel="noopener noreferrer">
          TMDB
        </a>
        .
      </p>

      <h2>Counter-notice</h2>
      <p>
        If you believe material was removed by mistake, you may send a
        counter-notice to the same address with the details above and a
        statement, under penalty of perjury, that you believe the removal was a
        mistake.
      </p>
    </article>
  );
}
