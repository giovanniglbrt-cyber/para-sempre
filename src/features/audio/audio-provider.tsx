"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { caminhoPublico } from "../caminho-publico";
import { efeitos, trilhaDaPagina, type Efeito } from "./mapa-de-sons";
import { efeitosDisponiveis, trilhasDisponiveis } from "./disponiveis";

type Som = {
  temTrilha: boolean; temEfeitos: boolean; silencio: boolean; tocando: boolean; alternar: () => void;
  tocar: (efeito: Efeito, aoTerminar?: () => void) => void;
};
const Context = createContext<Som>({ temTrilha: false, temEfeitos: false, silencio: false, tocando: false, alternar() {}, tocar() {} });

export function AudioProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const trilha = trilhaDaPagina(pathname);
  const temTrilha = trilhasDisponiveis.includes(trilha);
  const fundo = useRef<HTMLAudioElement | null>(null);
  const efeitosAtivos = useRef(new Set<HTMLAudioElement>());
  const silenciado = useRef(false);
  const [tocando, definir] = useState(false);
  const [silencio, definirSilencio] = useState(false);
  const temEfeitos = efeitosDisponiveis.length > 0;

  const reproduzir = useCallback((faixa: HTMLAudioElement) => {
    void faixa.play().then(() => { if (fundo.current === faixa) definir(!faixa.paused); }).catch(() => { if (fundo.current === faixa) definir(false); });
  }, []);

  useEffect(() => {
    silenciado.current = localStorage.getItem("gp.demo.silencio") === "1";
    definirSilencio(silenciado.current);
    definir(false);
    if (!temTrilha) return;
    const faixa = new Audio(caminhoPublico(`/audio/trilhas/${trilha}.mp3`));
    faixa.loop = true;
    faixa.volume = 0.28;
    fundo.current = faixa;
    if (!silenciado.current) reproduzir(faixa);
    return () => {
      fundo.current = null;
      faixa.pause();
      faixa.removeAttribute("src");
      faixa.load();
    };
  }, [trilha, temTrilha, reproduzir]);

  const alternar = useCallback(() => {
    const faixa = fundo.current;
    const silenciar = faixa ? tocando : !silenciado.current;
    silenciado.current = silenciar;
    definirSilencio(silenciar);
    localStorage.setItem("gp.demo.silencio", silenciar ? "1" : "0");
    if (silenciar) {
      faixa?.pause();
      efeitosAtivos.current.forEach(audio => audio.pause());
      efeitosAtivos.current.clear();
      definir(false);
    } else if (faixa) reproduzir(faixa);
  }, [reproduzir, tocando]);

  const tocar = useCallback((efeito: Efeito, aoTerminar?: () => void) => {
    const arquivo = efeitos[efeito];
    if (silenciado.current || !efeitosDisponiveis.includes(arquivo)) { aoTerminar?.(); return; }
    const audio = new Audio(caminhoPublico(`/audio/efeitos/${arquivo}.mp3`));
    audio.volume = 0.55;
    efeitosAtivos.current.add(audio);
    const finalizar = () => { if (efeitosAtivos.current.delete(audio)) aoTerminar?.(); };
    audio.addEventListener("ended", finalizar, { once: true });
    audio.addEventListener("error", finalizar, { once: true });
    void audio.play().catch(finalizar);
  }, []);

  useEffect(() => {
    const navega = (evento: MouseEvent) => {
      const ancora = evento.target instanceof Element && evento.target.closest("a[href]");
      if (ancora instanceof HTMLAnchorElement && ancora.origin === location.origin && ancora.pathname !== location.pathname && !ancora.download && !ancora.dataset.semSom) tocar("navegar");
    };
    const media = new Set<HTMLMediaElement>();
    const atenuar = (evento: Event) => {
      const alvo = evento.target;
      if (!(alvo instanceof HTMLMediaElement)) return;
      if (evento.type === "play") media.add(alvo);
      else media.delete(alvo);
      if (fundo.current) fundo.current.volume = [...media].some(elemento => elemento.isConnected) ? 0.07 : 0.28;
    };
    document.addEventListener("click", navega);
    for (const evento of ["play", "pause", "ended"]) document.addEventListener(evento, atenuar, true);
    return () => {
      document.removeEventListener("click", navega);
      for (const evento of ["play", "pause", "ended"]) document.removeEventListener(evento, atenuar, true);
    };
  }, [tocar]);

  return <Context.Provider value={{ temTrilha, temEfeitos, silencio, tocando, alternar, tocar }}>{children}</Context.Provider>;
}
export const useSom = () => useContext(Context);
