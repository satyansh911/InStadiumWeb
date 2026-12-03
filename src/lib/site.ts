/** Public base URL of the web app, used for QR payloads, metadata and share links. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');

/** URL scheme registered by the mobile app (see InStadiumApp/app.json). */
export const APP_SCHEME = process.env.APP_DEEPLINK_SCHEME || 'instadiumapp';

/** Android package name of the mobile app, used for intent:// links. */
export const ANDROID_PACKAGE = process.env.ANDROID_PACKAGE_NAME || 'com.instadium.app';
