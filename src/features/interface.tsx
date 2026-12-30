"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Captions, ChevronDown, Heart, Menu, ShoppingBag, Volume2, VolumeX, X } from "lucide-react";
import { useEstado } from "./estado";
import larguras from "./fotos-larguras.json";
import { useSom } from "./audio/audio-provider";
import { caminhoPublico, versaoPublica } from "./caminho-publico";

export function Foto({ id, alt = "Giovanni e Paloma", tamanhos = "(max-width: 700px) 95vw, 45vw", className, posicao }: {
  id: string; alt?: string; tamanhos?: string; className?: string; posicao?: string;
}) {
  const tamanhosReais = larguras[id as keyof typeof larguras];
  const variantes = Object.entries(tamanhosReais ?? {}).map(([tamanho, largura]) => `${caminhoPublico(`/fotos/${id}-${tamanho}.webp`)} ${largura}w`).join(", ");
  return <img src={caminhoPublico(`/fotos/${id}-960.webp`)} srcSet={variantes} sizes={tamanhos}
    loading="lazy" decoding="async" alt={alt} className={className} style={posicao ? { objectPosition: posicao } : undefined} />;
}

export function Moldura({ children }: { children: ReactNode }) {
  const { dados, perfil, entrar, pronto } = useEstado();
  const { temTrilha, temEfeitos, silencio, tocando, alternar } = useSom();
  const atual = usePathname();
  const router = useRouter();
  const [menu, abrirMenu] = useState(false);
  const [ampliado, ampliar] = useState(false);
  const [perfis, abrirPerfis] = useState(false);
  const reservado = perfil === "convidado" || perfil === "padrinhos";
  const rotuloSom = temTrilha ? tocando ? "Pausar música e efeitos" : "Ativar música"
    : temEfeitos ? silencio ? "Ativar efeitos sonoros" : "Silenciar efeitos sonoros" : "Trilha indisponível nesta página";
  const total = dados.itens.reduce((s, i) => s + i.quantidade, 0);
  useEffect(() => ampliar(localStorage.getItem("gp.demo.texto") === "1"), []);
  useEffect(() => { document.documentElement.dataset.texto = ampliado ? "maior" : "normal"; }, [ampliado]);
  useEffect(() => { abrirMenu(false); }, [atual]);

  return <>
    <a className="pular" href="#conteudo">Pular para o conteúdo</a>
    <header className="topo">
      <div className="topo-interno">
        <Link href="/" className="assinatura" aria-label="Para sempre G&P, início"><span>Para sempre</span><strong>G<span>&amp;</span>P</strong></Link>
        <nav aria-label="Navegação principal" id="navegacao-principal" className={menu ? "navegacao aberta" : "navegacao"}>
          <Link href="/#historia" onClick={() => abrirMenu(false)}>Nossa história</Link>
          <Link href="/#presentes" onClick={() => abrirMenu(false)}>Presentes</Link>
          {reservado && <><Link href="/evento" aria-current={atual === "/evento" ? "page" : undefined}>O casamento</Link><Link href="/presenca" aria-current={atual === "/presenca" ? "page" : undefined}>Presença</Link></>}
          {perfil === "padrinhos" && <Link href="/padrinhos">Padrinhos</Link>}
          {perfil === "noivos" && <Link href="/painel">Painel</Link>}
        </nav>
        <div className="topo-acoes">
          <button className="icone texto-controle" title="Tamanho do texto" aria-label="Aumentar tamanho do texto" aria-pressed={ampliado} onClick={() => {
            localStorage.setItem("gp.demo.texto", ampliado ? "0" : "1"); ampliar(!ampliado);
          }}>Aa</button>
          <button className={`icone som-controle${temTrilha && !tocando ? " som-ativar" : ""}`} onClick={alternar} aria-label={rotuloSom} title={temTrilha ? rotuloSom : `Trilha indisponível nesta página. ${rotuloSom}`} disabled={!temTrilha && !temEfeitos}>
            {tocando || (!temTrilha && temEfeitos && !silencio) ? <Volume2 size={19} /> : <VolumeX size={19} />}
            {temTrilha && !tocando && <span>Ativar música</span>}
          </button>
          <Link href="/carrinho" className="icone sacola" aria-label={`Carrinho, ${total} ${total === 1 ? "item" : "itens"}`}><ShoppingBag size={19} />{total > 0 && <span>{total}</span>}</Link>
          <button className="icone menu-botao" aria-controls="navegacao-principal" aria-expanded={menu} aria-label={menu ? "Fechar menu" : "Abrir menu"} onClick={() => abrirMenu(!menu)}>{menu ? <X size={21} /> : <Menu size={21} />}</button>
        </div>
      </div>
    </header>
    {versaoPublica && <div className="faixa-perfil"><div className="secao"><span>Prévia pública · datas, acessos e pagamentos de demonstração</span></div></div>}
    {perfil !== "publico" && <div className="faixa-perfil"><div className="secao">
      <span><Heart size={13} /> {perfil === "noivos" ? "Painel dos noivos" : perfil === "padrinhos" ? "Convite de padrinhos" : "Seu convite"} · demonstração</span>
      {reservado && <span className="atalhos"><Link href="/quiz">Quiz</Link><Link href="/mural">Mural</Link></span>}
      <button onClick={() => abrirPerfis(true)}>Trocar acesso <ChevronDown size={14} /></button>
    </div></div>}
    <main id="conteudo" data-pronto={pronto ? "sim" : undefined} tabIndex={-1}>{children}</main>
    <footer className="rodape">
      <div className="secao rodape-interior">
        <Link href="/" className="assinatura"><span>Para sempre</span><strong>G<span>&amp;</span>P</strong></Link>
        <p>Com carinho,<br /><em>Giovanni e Paloma</em></p>
        <button className="link-texto" onClick={() => abrirPerfis(true)}>Acessos de demonstração <ArrowRight size={16} /></button>
      </div>
    </footer>
    {perfis && <PainelModal titulo="Acessos de demonstração" fechar={() => abrirPerfis(false)}>
      <p>Explore cada área do site com dados fictícios.</p>
      <div className="lista-acessos">
        <Link className="botao botao-borda" href="/convite/convidada-demo" onClick={() => abrirPerfis(false)}>Convite individual <ArrowRight size={17} /></Link>
        <Link className="botao botao-borda" href="/convite/padrinhos-demo" onClick={() => abrirPerfis(false)}>Convite de padrinhos <ArrowRight size={17} /></Link>
        <Link className="botao botao-borda" href="/painel/demo" onClick={() => abrirPerfis(false)}>Painel dos noivos <ArrowRight size={17} /></Link>
        <button className="link-texto" onClick={() => { entrar(null); abrirPerfis(false); router.push("/"); }}>Voltar ao acesso público</button>
      </div>
    </PainelModal>}
  </>;
}

export function PainelModal({ titulo, fechar, className = "", children }: { titulo: string; fechar: () => void; className?: string; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { tocar } = useSom();
  useEffect(() => { dialog.current?.showModal(); tocar("abrir"); }, [tocar]);
  const encerrar = () => { tocar("fechar"); dialog.current?.close(); fechar(); };
  return <dialog ref={dialog} className={`modal ${className}`} aria-label={titulo}
    onCancel={e => { e.preventDefault(); encerrar(); }}
    onClick={e => { if (e.target === e.currentTarget) { const r = e.currentTarget.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) encerrar(); } }}>
    <header><h2>{titulo}</h2><button autoFocus className="icone" aria-label="Fechar janela" onClick={encerrar}><X size={21} /></button></header>
    {children}
  </dialog>;
}

export function CabecalhoPagina({ titulo, foto, texto, voltar, className = "", children }: {
  titulo: string; foto: string; texto?: string; voltar?: [string, string]; className?: string; children?: ReactNode;
}) {
  return <header className={`cabecalho-pagina ${className}`}>
    <div className="secao cabecalho-pagina-interior">
      <div>{voltar && <Link className="voltar" href={voltar[0]}><ArrowLeft size={16} /> {voltar[1]}</Link>}
        <h1>{titulo}</h1>{texto && <p>{texto}</p>}{children}</div>
      <Foto id={foto} tamanhos="(max-width: 700px) 28vw, 300px" />
    </div>
  </header>;
}

export function Restrito({ foto, painel = false }: { foto: string; painel?: boolean }) {
  const { pronto } = useEstado();
  if (!pronto) return <CabecalhoPagina foto={foto} titulo={painel ? "Painel dos noivos" : "Seu convite"} texto="Carregando o acesso de demonstração…" />;
  return <><CabecalhoPagina foto={foto} titulo={painel ? "Painel dos noivos" : "Seu convite"} texto={painel ? "Abra o acesso de demonstração para consultar o painel." : "Esta página abre com o link do seu convite."} voltar={["/", "Início"]} />
    <div className="secao corpo"><Link className="botao" href={painel ? "/painel/demo" : "/convite/convidada-demo"}>{painel ? "Abrir painel de demonstração" : "Abrir convite de demonstração"} <ArrowRight size={17} /></Link></div></>;
}

export function VideoTemporario({ tipo, nome }: { tipo: "boas-vindas" | "obrigado"; nome?: string }) {
  const mensagem = tipo === "obrigado"
    ? nome ? `Obrigado por fazer parte do nosso dia, ${nome}!` : "Obrigado por celebrar esse momento com a gente!"
    : "Que bom ter você com a gente neste dia.";
  const [legendas, definirLegendas] = useState(caminhoPublico(`/videos-demo/${tipo}.vtt`));

  useEffect(() => {
    const texto = mensagem.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replace(/[\r\n]+/g, " ");
    const conteudo = `WEBVTT\n\n00:00:00.400 --> 00:00:06.600\n${texto}\n`;
    const url = URL.createObjectURL(new Blob([conteudo], { type: "text/vtt" }));
    definirLegendas(url);
    return () => URL.revokeObjectURL(url);
  }, [mensagem]);

  return <figure className="video-temporario">
    <video controls playsInline preload="none" poster={caminhoPublico(tipo === "obrigado" ? "/fotos/img_3107-960.webp" : "/fotos/img_0146-960.webp")}
      aria-label={tipo === "obrigado" ? "Vídeo de demonstração do agradecimento" : "Vídeo de demonstração de boas-vindas"}>
      <source src={caminhoPublico(`/videos-demo/${tipo}.mp4`)} type="video/mp4" />
      <track kind="captions" label="Português" srcLang="pt-BR" src={legendas} default />
    </video>
    <figcaption><Captions size={16} /> {mensagem}<span>Vídeo de demonstração com fotos · vídeo do casal pendente</span></figcaption>
  </figure>;
}

export type Estilo = CSSProperties & Record<`--${string}`, string | number>;
