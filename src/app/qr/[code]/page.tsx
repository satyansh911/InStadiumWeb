import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { appDeepLink } from "@/lib/qr";
import { ANDROID_PACKAGE, APP_SCHEME, SITE_URL } from "@/lib/site";
import QrOpen from "./QrOpen";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Open Stadium Guide",
  robots: { index: false },
};

export default async function QrPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;

  const mapping = await prisma.qRMapping.findUnique({
    where: { qrCode: decodeURIComponent(code) },
    include: { stadium: { select: { id: true, name: true } } },
  });

  if (!mapping) {
    notFound();
  }

  const webPath = `/stadium/${encodeURIComponent(mapping.stadiumId)}`;
  const userAgent = (await headers()).get("user-agent") ?? "";
  const isAndroid = /Android/i.test(userAgent);
  const isIos = /iPhone|iPad|iPod/i.test(userAgent);

  // Desktop browsers cannot run the app, so go straight to the web guide
  if (!isAndroid && !isIos) {
    redirect(webPath);
  }

  const deepLink = appDeepLink(mapping.stadiumId);
  // Chrome on Android opens the app when installed, otherwise follows the fallback URL itself
  const androidIntent =
    `intent://stadium/${encodeURIComponent(mapping.stadiumId)}?welcome=1` +
    `#Intent;scheme=${APP_SCHEME};package=${ANDROID_PACKAGE};` +
    `S.browser_fallback_url=${encodeURIComponent(`${SITE_URL}${webPath}`)};end`;

  return (
    <QrOpen
      stadiumName={mapping.stadium.name}
      webPath={webPath}
      appUrl={isAndroid ? androidIntent : deepLink}
      autoOpen={isAndroid}
    />
  );
}
