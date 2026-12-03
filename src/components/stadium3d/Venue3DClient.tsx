"use client";

import dynamic from "next/dynamic";
import type { Venue3DViewerProps } from "./Venue3DViewer";

/** WebGL only runs in the browser, so the viewer is loaded client-side. */
const Venue3DViewer = dynamic(() => import("./Venue3DViewer"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[100svh] w-full flex-col items-center justify-center gap-4 bg-plum text-blush">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-blush/20 border-t-blush" />
      <p className="font-sans text-[10px] uppercase tracking-[0.4em] text-blush/60">Building the stadium…</p>
    </div>
  ),
});

export default function Venue3DClient(props: Venue3DViewerProps) {
  return <Venue3DViewer {...props} />;
}
