import { permanentRedirect } from "next/navigation";

// Search and the map view now live on /stadiums; keep old links working
export default function SearchPage() {
  permanentRedirect("/stadiums");
}
