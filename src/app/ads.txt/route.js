import { SITE } from "@/config/config";

// Serves /ads.txt for AdSense once NEXT_PUBLIC_ADSENSE_CLIENT is set.
export function GET() {
  const publisherId = SITE.adsenseClient.replace(/^ca-/, "");
  const body = publisherId
    ? `google.com, ${publisherId}, DIRECT, f08c47fec0942fa0\n`
    : "# ads.txt: set NEXT_PUBLIC_ADSENSE_CLIENT to publish your AdSense record\n";
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
