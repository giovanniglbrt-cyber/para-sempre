"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Copy, Heart, MailOpen, Shirt, Clock3 } from "lucide-react";
import { CabecalhoPagina, Foto, Restrito } from "./interface";
import { convites, fotos, conviteValido, type Convite } from "./conteudo";
import { useEstado } from "./estado";
import { useSom } from "./audio/audio-provider";
import { caminhoPublico } from "./caminho-publico";
import { cidadeEvento, dataDoEvento } from "./programacao";
import { QR } from "./presentes/checkout";

export function ConviteTela({ token }: { token?: string }) {
  const { convite, entrar } = useEstado();
  const { tocar } = useSom();
  const [fase, definirFase] = useState<"fechado" | "abrindo" | "aberto">("fechado");
  const tempo = useRef<number | null>(null);
  const valido = token && conviteValido(token) ? token : token ? null : convite;
  useEffect(() => {
    if (valido) entrar(valido);
    definirFase("fechado");
    return () => { if (tempo.current !== null) window.clearTimeout(tempo.current); };
  }, [valido, entrar]);

  if (!valido) return <Restrito foto={fotos.convite} />;

  const dados = convites[valido];
  const nomes = dados.pessoas.map(p => p.nome).join(" e ");
  const abrir = () => {
    if (fase !== "fechado") return;
    tocar("envelope");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) definirFase("aberto");
    else {
      definirFase("abrindo");
      tempo.current = window.setTimeout(() => definirFase("aberto"), 4800);
    }
  };
  return <section className="convite-tela secao">
    <div className="convite-intro">
      <div className="sinal"><span /><Heart size={16} strokeWidth={1.35} /><span /></div>
      <h1>Um convite<br />para <em>você.</em></h1>
      <p>{nomes}</p>
      <Foto id={fotos.convite} posicao="50% 36%" tamanhos="(max-width: 700px) 45vw, 340px" />
    </div>
    <div className="convite-interacao">
      <div className={`envelope ${fase}`}>
        <div className="envelope-fundo" />
        <div className="envelope-carta" aria-hidden={fase !== "aberto"}>
          <div className="sinal"><span /><Heart size={13} /><span /></div>
          <strong>Giovanni <em>&amp;</em> Paloma</strong>
          <p>{nomes}, esperamos {dados.pessoas.length > 1 ? "vocês" : "você"} para celebrar com a gente.</p>
          <small>{dataDoEvento} · {cidadeEvento}</small>
        </div>
        <div className="envelope-bolso" />
        <div className="envelope-aba" />
        <div className="envelope-selo"><Heart size={22} strokeWidth={1.4} /></div>
      </div>
      {fase === "fechado" ? <button className="botao" onClick={abrir}><MailOpen size={18} /> Abrir envelope</button> :
        fase === "abrindo" ? <p className="status-inline" role="status">Abrindo o convite…</p> : <div className="grupo convite-acoes">
          <Link className="botao" href="/evento">Ver o casamento <ArrowRight size={17} /></Link>
          {dados.papel === "padrinhos" && <Link className="botao botao-borda" href="/padrinhos">Área dos padrinhos</Link>}
        </div>}
      <small className="texto-menor">Convite de demonstração · {dados.papel === "padrinhos" ? "acesso compartilhado" : "acesso individual"}</small>
    </div>
  </section>;
}

function LinkPadrinhos({ token }: { token: Convite }) {
  const [url, definirUrl] = useState("");
  const [copiado, definirCopiado] = useState(false);
  const { tocar } = useSom();
  useEffect(() => definirUrl(new URL(caminhoPublico(`/convite/${token}/`), window.location.origin).href), [token]);
  async function copiar() {
    try { await navigator.clipboard.writeText(url); definirCopiado(true); tocar("acao"); }
    catch { definirCopiado(false); }
  }
  return <section className="resumo qr-padrinhos"><h2>Convite do casal</h2><p>{convites[token].pessoas.map(p => p.nome).join(" e ")}</p>
    {url && <QR valor={url} alt="QR Code para o convite de demonstração dos dois padrinhos" />}
    <div className="grupo"><button className="link-texto" onClick={copiar}>{copiado ? <Check size={16} /> : <Copy size={16} />}{copiado ? "Link copiado" : "Copiar link"}</button><Link className="link-texto" href={`/convite/${token}`}>Ver envelope <ArrowRight size={16} /></Link></div>
  </section>;
}

export function Padrinhos() {
  const { convite, perfil } = useEstado();
  if (!convite || perfil !== "padrinhos") return <><CabecalhoPagina titulo="Padrinhos" foto={fotos.padrinhos} texto="Os detalhes desta página ficam no convite compartilhado dos padrinhos." voltar={["/", "Início"]} /><div className="secao corpo"><Link className="botao" href="/convite/padrinhos-demo">Abrir convite de padrinhos de demonstração <ArrowRight size={17} /></Link></div></>;
  return <><CabecalhoPagina titulo="Nossos padrinhos" foto={fotos.padrinhos} texto="Que alegria ter vocês ao nosso lado." voltar={["/evento", "O casamento"]} />
    <div className="secao corpo layout-form"><div className="fluxo">
      <div className="aviso">As orientações abaixo são exemplos para a demonstração.</div>
      <section className="orientacoes"><Shirt size={25} /><div><h2>Traje</h2><p>Sugestão ilustrativa de paleta em verde sálvia, bege e azul-marinho. A escolha final será informada no convite.</p><div className="amostras" aria-label="Amostras de cor: verde sálvia, bege e azul-marinho"><i /><i /><i /></div></div></section>
      <section className="orientacoes"><Clock3 size={25} /><div><h2>Chegada</h2><p>15h30 · horário ilustrativo para os padrinhos.</p></div></section>
      <Link className="botao" href="/presenca">Responder por pessoa <ArrowRight size={17} /></Link>
    </div><LinkPadrinhos token={convite} /></div></>;
}
