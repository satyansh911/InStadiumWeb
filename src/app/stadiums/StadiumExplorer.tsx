"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { Filter, LayoutGrid, Map as MapIcon, MapPin, Search, X } from "lucide-react";
import StadiumTile from "@/components/stadium/StadiumTile";
import type { StadiumCard } from "@/lib/queries";

const GlobalStadiumMap = dynamic(() => import("@/components/stadium/GlobalStadiumMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-plum/5 rounded-3xl animate-pulse flex items-center justify-center">
      <MapPin size={32} className="text-rose/20 animate-bounce" />
    </div>
  ),
});

export default function StadiumExplorer({ stadiums, sports }: { stadiums: StadiumCard[]; sports: string[] }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSport, setSelectedSport] = useState("All");
  const [viewMode, setViewMode] = useState<"grid" | "map">("grid");

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return stadiums.filter((stadium) => {
      const matchesSearch =
        !query ||
        stadium.name.toLowerCase().includes(query) ||
        stadium.city.toLowerCase().includes(query) ||
        stadium.state.toLowerCase().includes(query);
      const matchesSport = selectedSport === "All" || stadium.sports.includes(selectedSport);
      return matchesSearch && matchesSport;
    });
  }, [stadiums, searchQuery, selectedSport]);

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedSport("All");
  };

  return (
    <>
      {/* Search, filters and view toggle */}
      <section className="sticky top-[72px] z-40 bg-blush/80 backdrop-blur-md border-b border-rose/10 py-6 px-6">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-6 items-center justify-between">
          <div className="relative w-full lg:max-w-xs">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-rose/40" size={18} />
            <input
              type="search"
              placeholder="Search by stadium, city or state..."
              aria-label="Search stadiums"
              className="w-full pl-12 pr-10 py-3 bg-white border border-rose/10 rounded-full focus:outline-none focus:ring-2 focus:ring-rose/20 transition-all font-sans text-sm text-plum placeholder:text-plum/30"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-4 top-1/2 -translate-y-1/2 text-plum/30 hover:text-plum"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-4 overflow-x-auto pb-2 lg:pb-0 w-full lg:w-auto scrollbar-hide">
            <Filter size={16} className="text-rose shrink-0" />
            {["All", ...sports].map((sport) => (
              <button
                key={sport}
                onClick={() => setSelectedSport(sport)}
                aria-pressed={selectedSport === sport}
                className={`px-6 py-2 rounded-full font-sans text-[10px] tracking-[0.15em] uppercase whitespace-nowrap transition-all duration-300 ${
                  selectedSport === sport
                    ? "bg-rose text-blush shadow-lg shadow-rose/20"
                    : "bg-white text-plum/60 border border-rose/5 hover:border-rose/20"
                }`}
              >
                {sport}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 bg-plum/5 p-1 rounded-full shrink-0">
            {(["grid", "map"] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                aria-pressed={viewMode === mode}
                className={`flex items-center gap-2 px-5 py-2 rounded-full font-sans text-[10px] tracking-widest uppercase transition-all ${
                  viewMode === mode ? "bg-plum text-blush" : "text-plum/50 hover:text-plum"
                }`}
              >
                {mode === "grid" ? <LayoutGrid size={14} /> : <MapIcon size={14} />}
                {mode === "grid" ? "Grid" : "Map"}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 px-6 max-w-7xl mx-auto">
        {filtered.length === 0 ? (
          <div className="py-32 text-center">
            <h3 className="text-2xl font-light text-plum mb-4">No Stadiums Found</h3>
            <p className="text-plum/40 font-sans text-sm max-w-md mx-auto">
              No venues match your search. Try a different name, city or sport.
            </p>
            <button
              onClick={resetFilters}
              className="mt-12 font-sans text-[11px] uppercase tracking-[0.2em] text-rose border-b border-rose transition-all hover:tracking-[0.3em]"
            >
              Clear All Filters
            </button>
          </div>
        ) : viewMode === "map" ? (
          <div className="h-[70vh] min-h-[500px]">
            <GlobalStadiumMap stadiums={filtered} />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-24">
            <AnimatePresence mode="popLayout">
              {filtered.map((stadium) => (
                <motion.div
                  layout
                  key={stadium.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.4 }}
                >
                  <StadiumTile stadium={stadium} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </section>
    </>
  );
}
