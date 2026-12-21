import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Mathe Teacher — Mathematik 5. Klasse Gymnasium Bayern",
    short_name: "Mathe Teacher",
    description:
      "Interaktive Mathematik für die 5. Klasse Gymnasium in Bayern (LehrplanPLUS): kurze Lektionen, Labore zum Anfassen, Aufgaben mit Fehlerdiagnose.",
    lang: "de",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#fdf8ef",
    theme_color: "#0e7c66",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ],
  };
}
