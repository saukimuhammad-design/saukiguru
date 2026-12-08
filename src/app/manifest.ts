import type { MetadataRoute } from "next"
import { APP_NAME } from "@/lib/brand"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${APP_NAME} - Asisten Pembuatan Bahan Ajar`,
    short_name: APP_NAME,
    description:
      "Buat RPP, slide, soal, LKS, dan bahan ajar lain dengan bantuan AI.",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#1d4ed8",
    lang: "id",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
  }
}
