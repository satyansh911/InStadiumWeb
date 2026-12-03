import L from "leaflet";

/**
 * Leaflet's default marker uses CSS-relative image paths that bundlers break.
 * The images are copied from leaflet/dist/images into public/images/leaflet and
 * referenced by plain URL, which works the same under webpack and Turbopack.
 */
export const markerIcon = new L.Icon({
  iconUrl: "/images/leaflet/marker-icon.png",
  iconRetinaUrl: "/images/leaflet/marker-icon-2x.png",
  shadowUrl: "/images/leaflet/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});
