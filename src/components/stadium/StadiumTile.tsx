import Image from "next/image";
import Link from "next/link";
import { MapPin, Users, Calendar } from "lucide-react";
import { getOptimizedImageUrl } from "@/lib/cloudinary";
import type { StadiumCard } from "@/lib/queries";

type StadiumTileProps = {
  stadium: StadiumCard;
  /** Distance from the visitor or from another stadium, when known. */
  distanceKm?: number;
};

function formatDistance(km: number) {
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(km < 10 ? 1 : 0)} km`;
}

export default function StadiumTile({ stadium, distanceKm }: StadiumTileProps) {
  return (
    <Link href={`/stadium/${stadium.id}`} className="group flex flex-col card-hover">
      <div className="relative aspect-[3/4] mb-8 overflow-hidden rounded-2xl bg-plum shadow-2xl border border-rose/10">
        <Image
          src={getOptimizedImageUrl(stadium.image, { width: 800, height: 1000, crop: "fill" })}
          alt={stadium.name}
          fill
          unoptimized
          sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
          className="object-cover img-zoom saturate-[0.85] group-hover:saturate-100"
        />
        <div className="absolute top-6 left-6 flex flex-wrap gap-2">
          {stadium.sports.slice(0, 2).map((sport) => (
            <span
              key={sport}
              className="bg-rose/90 backdrop-blur-md text-blush px-4 py-1.5 rounded-full font-sans text-[9px] tracking-[0.2em] uppercase font-bold border border-white/20"
            >
              {sport}
            </span>
          ))}
        </div>
        {distanceKm !== undefined && (
          <span className="absolute bottom-6 left-6 bg-plum/80 backdrop-blur-md text-blush px-4 py-1.5 rounded-full font-sans text-[9px] tracking-[0.2em] uppercase font-bold">
            {formatDistance(distanceKm)} away
          </span>
        )}
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-2 text-rose/60">
          <MapPin size={12} />
          <span className="font-sans text-[10px] tracking-[0.2em] uppercase">
            {stadium.city}, {stadium.state}
          </span>
        </div>
        <h3 className="text-3xl font-light text-plum group-hover:italic group-hover:text-rose transition-all duration-300">
          {stadium.name}
        </h3>
        <div className="flex items-center gap-6 pt-2 border-t border-rose/10">
          <div className="flex items-center gap-2">
            <Users size={14} className="text-rose/40" />
            <span className="font-sans text-[10px] text-plum/60">{stadium.capacity.toLocaleString("en-IN")} seats</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar size={14} className="text-rose/40" />
            <span className="font-sans text-[10px] text-plum/60">Built {stadium.builtYear}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
