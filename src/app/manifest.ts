import type { MetadataRoute } from "next";
import { caminhoPublico } from "@/features/caminho-publico";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Para sempre G&P", short_name: "G&P", lang: "pt-BR",
    start_url: caminhoPublico("/"), display: "standalone", background_color: "#f7f5ee", theme_color: "#25382d",
    icons: [ { src: caminhoPublico("/icone-192.png"), sizes: "192x192", type: "image/png" }, { src: caminhoPublico("/icone-512.png"), sizes: "512x512", type: "image/png" } ],
  };
}
