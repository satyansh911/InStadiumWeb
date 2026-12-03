"use client";

import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { OSM_CONFIG } from "@/lib/maps";
import { markerIcon } from "@/lib/leaflet-icon";
import type { StadiumCard } from "@/lib/queries";

// Loaded with next/dynamic (ssr: false) because Leaflet needs the browser
export default function GlobalStadiumMap({ stadiums }: { stadiums: StadiumCard[] }) {
  const mapped = stadiums.filter((stadium) => stadium.latitude != null && stadium.longitude != null);

  return (
    <div className="w-full h-full rounded-3xl overflow-hidden shadow-2xl border border-rose/10 z-10 bg-blush/10">
      <MapContainer
        center={[20.5937, 78.9629]} // Centre of India
        zoom={5}
        scrollWheelZoom
        style={{ height: "100%", width: "100%" }}
        className="z-0"
      >
        <TileLayer attribution={OSM_CONFIG.attribution} url={OSM_CONFIG.tileUrl} />
        {mapped.map((stadium) => (
          <Marker key={stadium.id} position={[stadium.latitude!, stadium.longitude!]} icon={markerIcon}>
            <Popup>
              <div className="p-2 min-w-[200px]">
                {stadium.sports.length > 0 && (
                  <span className="font-sans text-[8px] tracking-widest uppercase text-rose font-bold block mb-1">
                    {stadium.sports.join(" · ")}
                  </span>
                )}
                <p className="font-sans text-sm font-bold text-plum mb-2 leading-tight">{stadium.name}</p>
                <p className="text-[10px] text-plum/60 mb-4 flex items-center gap-1 italic">
                  <MapPin size={10} /> {stadium.city}, {stadium.state}
                </p>
                <div className="flex flex-col gap-2 mt-4">
                  <Link
                    href={`/stadium/${stadium.id}`}
                    className="w-full py-2 bg-rose text-blush text-center text-[9px] uppercase tracking-[0.2em] rounded-md hover:bg-plum transition-colors duration-300"
                  >
                    Explore Venue
                  </Link>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${stadium.latitude},${stadium.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2 bg-plum/5 text-rose text-center text-[9px] uppercase tracking-[0.2em] rounded-md hover:bg-rose/10 transition-colors duration-300 border border-rose/5"
                  >
                    Get Directions
                  </a>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
