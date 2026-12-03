"use client";

import { useEffect } from "react";
import Link from "next/link";

type QrOpenProps = {
  stadiumName: string;
  webPath: string;
  appUrl: string;
  /** Android intents fall back to the web on their own, so they can open immediately. */
  autoOpen: boolean;
};

export default function QrOpen({ stadiumName, webPath, appUrl, autoOpen }: QrOpenProps) {
  useEffect(() => {
    if (autoOpen) {
      window.location.href = appUrl;
    }
  }, [autoOpen, appUrl]);

  return (
    <main className="min-h-screen bg-blush flex items-center justify-center p-6">
      <div className="w-full max-w-md text-center">
        <p className="font-sans text-[10px] tracking-[0.3em] uppercase text-rose font-bold mb-4">Welcome to</p>
        <h1 className="text-4xl font-light text-plum mb-12">{stadiumName}</h1>

        <div className="space-y-4">
          <a
            href={appUrl}
            className="block w-full bg-rose text-blush font-sans text-xs uppercase tracking-[0.2em] py-5 rounded-2xl hover:bg-plum transition-colors"
          >
            Open in InStadium app
          </a>
          <Link
            href={webPath}
            className="block w-full border border-plum/20 text-plum font-sans text-xs uppercase tracking-[0.2em] py-5 rounded-2xl hover:bg-plum hover:text-blush transition-colors"
          >
            Continue on the web
          </Link>
        </div>
      </div>
    </main>
  );
}
