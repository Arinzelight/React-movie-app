import Watchlist from "@/views/Watchlist/Watchlist";

export const metadata = {
  title: "My Watchlist",
  robots: { index: false, follow: true },
};

export default function Page() {
  return <Watchlist />;
}
