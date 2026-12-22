import Link from "next/link";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="legalPage" style={{ textAlign: "center", paddingTop: 48 }}>
      <h1>Page not found</h1>
      <p>We couldn&apos;t find that movie, series or page.</p>
      <p>
        <Link href="/">Back to trending</Link> · <Link href="/search">Search</Link>
      </p>
    </div>
  );
}
