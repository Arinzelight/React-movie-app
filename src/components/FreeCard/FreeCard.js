import Link from "next/link";
import DownloadIcon from "@mui/icons-material/Download";
import { archiveThumb, licenseLabel } from "@/services/archive";
import "./FreeCard.css";

/** Poster card for a free (public-domain / CC) film from the Internet Archive. */
export default function FreeCard({ item }) {
  return (
    <Link
      href={`/free/${encodeURIComponent(item.identifier)}`}
      className="freeCard"
    >
      <div className="freeCard__thumb">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={archiveThumb(item.identifier)} alt="" loading="lazy" />
        <span className="freeCard__license">
          {licenseLabel(item.licenseurl)}
        </span>
        <span className="freeCard__dl" aria-hidden="true">
          <DownloadIcon sx={{ fontSize: 14 }} /> Free
        </span>
      </div>
      <div className="freeCard__body">
        <span className="freeCard__title">{item.title}</span>
        <span className="freeCard__meta">
          {item.year || "—"}
          {item.downloads > 0 && (
            <>
              {" "}
              · <DownloadIcon sx={{ fontSize: 13 }} />{" "}
              {Number(item.downloads).toLocaleString("en-US")}
            </>
          )}
        </span>
      </div>
    </Link>
  );
}
