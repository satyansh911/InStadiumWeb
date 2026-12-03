"use client";

import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { Navigation, ExternalLink } from "lucide-react";
import { OSM_CONFIG } from "@/lib/maps";
import { markerIcon } from "@/lib/leaflet-icon";

interface StadiumMapProps {
  lat: number;
  lng: number;
  stadiumName: string;
}

// Loaded through StadiumMapWrapper (next/dynamic, ssr: false) because Leaflet needs the browser
export default function StadiumMap({ lat, lng, stadiumName }: StadiumMapProps) {
  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

  return (
    <div className="relative w-full h-[450px] rounded-3xl overflow-hidden shadow-2xl border border-rose/10 z-10">
      <div className="absolute top-6 right-6 z-[1000]">
        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 px-6 py-3 bg-rose text-blush rounded-xl font-sans text-[10px] tracking-[0.2em] uppercase font-bold shadow-2xl shadow-rose/40 hover:bg-plum transition-all duration-500"
        >
          <Navigation size={14} />
          Get Directions
        </a>
      </div>

      <MapContainer center={[lat, lng]} zoom={15} scrollWheelZoom={false} style={{ height: "100%", width: "100%" }}>
        <TileLayer attribution={OSM_CONFIG.attribution} url={OSM_CONFIG.tileUrl} />
        <Marker position={[lat, lng]} icon={markerIcon}>
          <Popup>
            <div className="p-3 min-w-[200px]">
              <p className="font-sans text-sm font-bold text-plum mb-3 leading-tight">{stadiumName}</p>
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full py-2 bg-plum/5 hover:bg-rose/10 text-rose font-sans text-[9px] tracking-widest uppercase font-bold rounded-lg transition-colors border border-rose/10"
              >
                <ExternalLink size={12} />
                Open in Google Maps
              </a>
            </div>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}
