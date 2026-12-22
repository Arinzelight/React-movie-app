import Link from "next/link";
import { SITE } from "@/config/config";

export const metadata = {
  title: "Privacy Policy",
  description: `How ${SITE.name} collects, uses and protects information, including cookies and advertising.`,
  alternates: { canonical: "/privacy-policy" },
};

const UPDATED = "December 22, 2026";

export default function PrivacyPolicyPage() {
  return (
    <article className="legalPage">
      <h1>Privacy Policy</h1>
      <p className="legalPage__updated">Last updated: {UPDATED}</p>

      <p>
        This policy explains what information {SITE.name} (&quot;we&quot;,
        &quot;us&quot;) collects when you use {SITE.url}, how it is used, and
        the choices you have.
      </p>

      <h2>Information we collect</h2>
      <ul>
        <li>
          <strong>Information stored on your device.</strong> Your watchlist,
          recently viewed titles, recent searches and preferred streaming
          country are saved in your browser&apos;s local storage. This data stays
          on your device; we don&apos;t receive or store it on our servers. You
          can clear it at any time from your browser settings or with the
          &quot;Clear&quot; buttons on the site.
        </li>
        <li>
          <strong>Technical data.</strong> Like most websites, our hosting
          provider automatically logs basic request data such as IP address,
          browser type, pages requested and timestamps, for security and to
          keep the service running.
        </li>
        <li>
          <strong>Information you send us.</strong> If you email us, we receive
          your email address and message, and use them only to reply.
        </li>
      </ul>

      <h2>Cookies and advertising</h2>
      <p>
        We use Google AdSense to show advertisements. Third-party vendors,
        including Google, use cookies to serve ads based on your prior visits to
        this website or other websites.
      </p>
      <ul>
        <li>
          Google&apos;s use of advertising cookies enables it and its partners
          to serve ads to you based on your visits to this site and/or other
          sites on the Internet.
        </li>
        <li>
          You may opt out of personalized advertising by visiting{" "}
          <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">
            Google Ads Settings
          </a>
          . You can also opt out of some third-party vendors&apos; use of
          cookies for personalized advertising at{" "}
          <a href="https://www.aboutads.info/choices" target="_blank" rel="noopener noreferrer">
            www.aboutads.info
          </a>
          .
        </li>
        <li>
          Learn more about{" "}
          <a
            href="https://policies.google.com/technologies/partner-sites"
            target="_blank"
            rel="noopener noreferrer"
          >
            how Google uses information from sites that use its services
          </a>
          .
        </li>
      </ul>
      <p>
        Visitors in the European Economic Area, the United Kingdom and
        Switzerland are asked for consent before personalized ads or
        non-essential cookies are used, through a consent banner.
      </p>

      <h2>Third-party content</h2>
      <p>
        Some pages embed content from other services, which may set their own
        cookies and are covered by their own privacy policies:
      </p>
      <ul>
        <li>YouTube (trailers): Google Privacy Policy</li>
        <li>The Internet Archive (free film player and downloads)</li>
        <li>The Movie Database (TMDB) (images)</li>
      </ul>
      <p>
        Links to streaming services take you to their websites, where their own
        privacy policies apply.
      </p>

      <h2>How we use information</h2>
      <ul>
        <li>To operate, secure and improve the website</li>
        <li>To show advertising that keeps the site free</li>
        <li>To respond to your messages</li>
      </ul>
      <p>We do not sell your personal information.</p>

      <h2>Children&apos;s privacy</h2>
      <p>
        This site is not directed to children under 13, and we do not knowingly
        collect personal information from them.
      </p>

      <h2>Your rights</h2>
      <p>
        Depending on where you live (for example under the GDPR, UK GDPR,
        CCPA or Nigeria&apos;s NDPA), you may have the right to access, correct
        or delete personal data we hold about you, or to object to its
        processing. Contact us using the details below to make a request.
      </p>

      <h2>Changes to this policy</h2>
      <p>
        We may update this policy from time to time. Changes take effect when
        posted on this page, with the &quot;Last updated&quot; date revised.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about this policy? Email{" "}
        <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a> or see
        our <Link href="/contact">contact page</Link>.
      </p>
    </article>
  );
}
