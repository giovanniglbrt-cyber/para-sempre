"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight, Gift, ShoppingBag, MessageCircle, Heart } from "lucide-react";
import { useState, type FormEvent, type TouchEvent } from "react";
import { Foto } from "@/features/interface";
import { caminhoPublico } from "@/features/caminho-publico";
import { nomesAutorizados, progresso, useEstado } from "@/features/estado";
import { useSom } from "@/features/audio/audio-provider";
import { opcoes, presentes, reais, type Presente } from "./catalogo";

export function Progresso({ item }: { item: Presente }) {
  const { dados, perfil } = useEstado();
  const recebido = progresso(dados, item.slug);
  const concluido = recebido >= item.meta;
  const mudou = recebido !== item.inicial;
  const origem = item.slug === "pacote-do-casamento" ? "valor inicial ilustrativo" : "progresso inicial de demonstração";
  const legenda = mudou ? `Inclui ${origem}` : origem[0].toUpperCase() + origem.slice(1);
  const faltam = Math.min(100, Math.max(0, Math.ceil(100 - 100 * recebido / item.meta)));
  return <div className="progresso">
    <div className="progresso-rotulo">{concluido ? <strong className="selo"><Check size={15} /> Meta conquistada</strong> : <strong>Faltam {faltam}% para a meta</strong>}
      {perfil === "padrinhos" && <span>{reais(recebido)} de {reais(item.meta)}</span>}
    </div>
    <progress aria-label={`Progresso de ${item.nome}`} max={100} value={100 - faltam} />
    {item.inicial > 0 && <small>{legenda}</small>}
  </div>;
}

function Contribuir({ item, compacto = false }: { item: Presente; compacto?: boolean }) {
  const [valor, escolher] = useState<number>(opcoes[0]);
  const [adicionado, definirAdicionado] = useState(false);
  const { colocar } = useEstado();
  const { tocar } = useSom();
  const router = useRouter();
  const adicionar = (event: FormEvent) => {
    event.preventDefault();
    tocar("acao");
    colocar(item.slug, valor);
    definirAdicionado(true);
    if (compacto) router.push("/carrinho");
  };
  return <form className="escolha-presente" onSubmit={adicionar}>
    <fieldset><legend>Escolha sua contribuição</legend>
      <div className="opcoes-valores">{opcoes.map(opcao => <label key={opcao}><input type="radio" name={`valor-${item.slug}`} checked={opcao === valor} onChange={() => { escolher(opcao); tocar("acao"); }} /><span>{reais(opcao)}</span></label>)}</div>
    </fieldset>
    <div className="grupo"><button className="botao" type="submit">{compacto ? <><Heart size={16} /> Contribuir</> : <><ShoppingBag size={16} /> Adicionar ao carrinho</>}</button>
      {compacto ? <Link className="link-texto" href={`/presentes/${item.slug}`}>Ver presente <ArrowRight size={15} /></Link> : adicionado && <Link className="link-texto" href="/carrinho">Abrir carrinho <ArrowRight size={15} /></Link>}</div>
    {!compacto && <span className="status-inline" role="status">{adicionado ? "Contribuição adicionada ao carrinho." : ""}</span>}
  </form>;
}

export function Carrossel() {
  const [indice, definir] = useState(0);
  const [x, definirX] = useState<number | null>(null);
  const { tocar } = useSom();
  const item = presentes[indice];
  const avancar = (novo: number) => { tocar("acao"); definir((novo + presentes.length) % presentes.length); };
  const gesto = (evento: TouchEvent) => {
    const toque = evento.changedTouches[0];
    if (x !== null && toque && Math.abs(toque.clientX - x) > 65) avancar(indice + (toque.clientX < x ? 1 : -1));
    definirX(null);
  };
  return <section className="carrossel" aria-roledescription="carrossel" aria-label="Presentes de casamento"
    onKeyDown={e => { if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && (e.target as HTMLElement).tagName !== "INPUT") { e.preventDefault(); avancar(indice + (e.key === "ArrowRight" ? 1 : -1)); } }}
    onTouchStart={e => definirX(e.touches[0]?.clientX ?? null)} onTouchEnd={gesto}>
    <div className="carrossel-barra">
      <div className="carrossel-contador"><Gift size={17} /><span aria-live="polite">Presente {indice + 1} de {presentes.length}</span></div>
      <div className="grupo carrossel-setas"><button className="icone borda-icone" aria-label="Presente anterior" onClick={() => avancar(indice - 1)}><ChevronLeft size={21} /></button><button className="icone borda-icone" aria-label="Próximo presente" onClick={() => avancar(indice + 1)}><ChevronRight size={21} /></button></div>
    </div>
    <article className="presente-card" key={item.slug}>
      <Link href={`/presentes/${item.slug}`} className="presente-foto" aria-label={`Ver ${item.nome}`} onClick={() => tocar("acao")} data-sem-som>
        <Foto id={item.foto} posicao={item.posicao} tamanhos="(max-width: 700px) 95vw, 45vw" />
      </Link>
      <div className="presente-card-conteudo">
        <h3>{item.nome}</h3><p>{item.descricao}</p>
        <Progresso item={item} /><Contribuir key={item.slug} item={item} compacto />
      </div>
    </article>
    <nav className="carrossel-itens" aria-label="Selecionar presente">
      {presentes.map((entrada, posicao) => <button type="button" key={entrada.slug} className={posicao === indice ? "selecionado" : ""} aria-current={posicao === indice ? "true" : undefined} onClick={() => avancar(posicao)}>{entrada.nome}</button>)}
    </nav>
  </section>;
}

export function PaginaPresente({ item }: { item: Presente }) {
  const { dados } = useEstado();
  const { tocar } = useSom();
  const [status, definirStatus] = useState("");
  const nomes = nomesAutorizados(dados, item.slug);
  const concluido = progresso(dados, item.slug) >= item.meta;
  const compartilhar = () => {
    tocar("acao");
    const url = new URL(caminhoPublico(`/presentes/${item.slug}/`), window.location.origin);
    const mensagem = `Olha este presente do casamento de Giovanni e Paloma: ${item.nome}. ${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(mensagem)}`, "_blank", "noopener,noreferrer");
  };
  const copiar = async () => {
    try { await navigator.clipboard.writeText(window.location.href); definirStatus("Link copiado."); tocar("acao"); }
    catch { definirStatus("Copie o endereço desta página na barra do navegador."); }
  };
  return <div className="secao pagina-presente">
    <Link className="voltar" href="/#presentes"><ArrowLeft size={16} /> Lista de presentes</Link>
    <div className="detalhe-presente">
      <figure><Foto id={item.foto} posicao={item.posicao} /><figcaption>Giovanni e Paloma</figcaption></figure>
      <div><h1>{item.nome}</h1><p className="introducao">{item.descricao}</p>
        <Progresso item={item} /><Contribuir item={item} />
        <div className="compartilhar grupo"><button className="link-texto" onClick={compartilhar}><MessageCircle size={17} /> Compartilhar no WhatsApp</button><button className="link-texto" onClick={copiar}>Copiar link</button></div>
        <p className="status-inline" role="status">{status}</p>
      </div>
    </div>
    {concluido && nomes.length > 0 && <section className="agradecimentos-item"><h2>Quem ajudou a conquistar</h2><ul>{nomes.map(nome => <li key={nome}>{nome}</li>)}</ul></section>}
    <div className="outros-presentes"><h2>Outros presentes</h2><div className="grupo">{presentes.filter(p => p.slug !== item.slug).map(p => <Link className="link-texto" href={`/presentes/${p.slug}`} key={p.slug}>{p.nome} <ArrowRight size={14} /></Link>)}</div></div>
  </div>;
}
