import Skeleton from "@mui/material/Skeleton";
import "../../views/Details/Details.css";

export default function DetailsSkeleton() {
  return (
    <div className="detailsPage">
      <Skeleton
        variant="rectangular"
        height={360}
        sx={{ bgcolor: "rgba(255,255,255,0.08)", borderRadius: "16px", mb: 3 }}
      />
      <Skeleton
        variant="text"
        width="45%"
        height={44}
        sx={{ bgcolor: "rgba(255,255,255,0.1)", mb: 1 }}
      />
      <Skeleton
        variant="text"
        width="80%"
        height={28}
        sx={{ bgcolor: "rgba(255,255,255,0.07)" }}
      />
    </div>
  );
}
