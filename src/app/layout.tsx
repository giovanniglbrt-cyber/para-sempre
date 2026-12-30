import type { Metadata } from "next";
import "@fontsource-variable/bodoni-moda";
import "@fontsource-variable/bodoni-moda/wght-italic.css";
import "@fontsource-variable/manrope";
import "./globals.css";
import { EstadoProvider } from "@/features/estado";
import { AudioProvider } from "@/features/audio/audio-provider";
import { caminhoPublico } from "@/features/caminho-publico";
import { Moldura } from "@/features/interface";

export const metadata: Metadata = {
  title: { default: "Para sempre G&P · Giovanni e Paloma", template: "%s · Para sempre G&P" },
  description: "A história e os presentes de casamento de Giovanni e Paloma.",
  robots: { index: false, follow: false },
  icons: { icon: caminhoPublico("/monograma.svg") },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="pt-BR"><body>
    <EstadoProvider><AudioProvider><Moldura>{children}</Moldura></AudioProvider></EstadoProvider>
  </body></html>;
}
