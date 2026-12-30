"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, Bell, CalendarDays, Check, ChevronDown, Clock3, ExternalLink, MapPin, Music2, Smartphone } from "lucide-react";
import { Agenda } from "./agenda";
import { CabecalhoPagina, PainelModal, Restrito } from "./interface";
import { convites, fotos } from "./conteudo";
import { cidadeEvento, dataComSemana, endereco, horarioCerimonia, horarioConvite, localEvento, mapaBusca, prazo, prazoCurto, prazoEmExtenso, siteLocal } from "./programacao";
import { useEstado, type Resposta } from "./estado";
import { useSom } from "./audio/audio-provider";

const destino = encodeURIComponent(mapaBusca);
type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

function Instalacao() {
  const { dados, editar } = useEstado();
  const { tocar } = useSom();
  const [ajuda, abrirAjuda] = useState(false);
  const [prompt, definirPrompt] = useState<InstallPrompt | null>(null);
  const [instalado, definirInstalado] = useState(false);

  useEffect(() => {
    const receber = (e: Event) => { e.preventDefault(); definirPrompt(e as InstallPrompt); };
    const instalou = () => definirInstalado(true);
    definirInstalado(window.matchMedia("(display-mode: standalone)").matches);
    window.addEventListener("beforeinstallprompt", receber);
    window.addEventListener("appinstalled", instalou);
    return () => {
      window.removeEventListener("beforeinstallprompt", receber);
      window.removeEventListener("appinstalled", instalou);
    };
  }, []);

  async function instalar() {
    if (!prompt) { abrirAjuda(true); return; }
    await prompt.prompt();
    definirInstalado((await prompt.userChoice).outcome === "accepted");
    definirPrompt(null);
  }

  return <section className="instalacao">
    <h2>Leve o convite com você</h2>
    <div className="grupo">
      <button className="botao botao-borda" disabled={instalado} onClick={() => void instalar()}><Smartphone size={17} />{instalado ? "Adicionado à tela inicial" : "Adicionar à tela inicial"}</button>
      <button className="botao botao-borda" aria-pressed={dados.avisos} onClick={() => { editar(d => ({ ...d, avisos: !d.avisos })); tocar("acao"); }}><Bell size={17} /> {dados.avisos ? "Desativar avisos de demonstração" : "Ativar avisos de demonstração"}</button>
    </div>
    <p className="texto-menor" role="status">{dados.avisos ? "Preferência de avisos registrada neste navegador. " : ""}A demonstração registra sua escolha para o futuro envio de lembretes.</p>
    {ajuda && <PainelModal titulo="Adicionar à tela inicial" fechar={() => abrirAjuda(false)}><p>No iPhone, abra no Safari, toque em Compartilhar e escolha <strong>Adicionar à Tela de Início</strong>.</p><p>No Android, abra o menu do navegador e procure <strong>Instalar app</strong> ou <strong>Adicionar à tela inicial</strong>.</p></PainelModal>}
  </section>;
}

export function Evento() {
  const { convite } = useEstado();
  const { tocar } = useSom();
  const [aberto, definirMapa] = useState(false);
  if (!convite) return <Restrito foto={fotos.evento} />;

  return <><CabecalhoPagina titulo="O casamento" foto={fotos.evento} texto={dataComSemana} voltar={["/", "Início"]} />
    <div className="secao corpo evento-corpo">
      <div className="evento-principal">
        <section className="programacao"><h2>Programação</h2><dl>
          <div><dt>{horarioConvite}</dt><dd>Chegada dos convidados</dd></div>
          <div><dt>{horarioCerimonia}</dt><dd>Cerimônia</dd></div>
          <div><dt>Após a cerimônia</dt><dd>Festa</dd></div>
        </dl></section>
        <section className="local"><MapPin size={22} /><h2>{localEvento}</h2><p>{endereco}</p>
          <div className="grupo"><button className="botao botao-borda" aria-controls="mapa-evento" aria-expanded={aberto} onClick={() => { definirMapa(!aberto); tocar(aberto ? "fechar" : "abrir"); }}>{aberto ? "Recolher mapa" : "Ver mapa"} <ChevronDown size={17} /></button>
            {siteLocal && <a className="link-texto" href={siteLocal} target="_blank" rel="noreferrer">Site do local <ExternalLink size={14} /></a>}</div>
        </section>
      </div>
      <div id="mapa-evento">{aberto && <div className="mapa">
        <iframe title={`Google Maps, ${localEvento} em ${cidadeEvento}`} src={`https://www.google.com/maps?q=${destino}&z=16&output=embed`} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
        <a className="link-texto" href={`https://www.google.com/maps/dir/?api=1&destination=${destino}`} target="_blank" rel="noreferrer">Traçar rota no Google Maps <ExternalLink size={15} /></a>
      </div>}</div>
      <div className="grupo evento-acoes"><Link href="/presenca" className="botao"><CalendarDays size={17} /> Responder ao convite <ArrowRight size={16} /></Link><Agenda /></div>
      <div className="evento-informacoes">
        <section><h2>O que vestir</h2><p>O branco fica reservado à noiva. As demais orientações sobre traje e cores serão informadas pelo casal.</p></section>
        <section className="faq"><h2>Perguntas frequentes</h2>
          <details><summary>Crianças podem ir? <ChevronDown size={16} /></summary><p>A orientação sobre crianças ainda será confirmada pelo casal.</p></details>
          <details><summary>Haverá estacionamento? <ChevronDown size={16} /></summary><p>Os detalhes de acesso e estacionamento ainda serão confirmados.</p></details>
        </section>
      </div>
      <Instalacao />
    </div></>;
}

function Responder({ id, nome }: { id: string; nome: string }) {
  const { dados, editar } = useEstado();
  const { tocar } = useSom();
  const anterior = dados.respostas[id];
  const [resposta, escolher] = useState<Resposta["resposta"] | "">("");
  const [musica, sugerir] = useState<string | null>(null);
  const [mensagem, definir] = useState("");
  const expirou = Date.now() > Date.parse(prazo);

  function salvar(e: FormEvent) {
    e.preventDefault();
    if (Date.now() > Date.parse(prazo)) { definir("O prazo de confirmação terminou."); return; }
    const escolha = resposta || anterior?.resposta;
    if (!escolha) { definir("Escolha se você vai ou não vai."); return; }
    editar(d => ({ ...d, respostas: { ...d.respostas, [id]: { nome, resposta: escolha, musica: (musica ?? anterior?.musica ?? "").trim(), quando: Date.now() } } }));
    tocar("acao");
    definir("Resposta salva.");
  }
  return <form className="resposta campos" onSubmit={salvar}>
    <h2>{nome}</h2>
    {anterior && <p className="presenca-estado"><Check size={17} /> Última resposta: {anterior.resposta === "vou" ? "Vou" : "Não vou"}</p>}
    <fieldset disabled={expirou}>
      <legend>Você vai ao casamento?</legend>
      <div className="opcoes-valores">
        <label><input type="radio" required checked={(resposta || anterior?.resposta) === "vou"} name={`rsvp-${id}`} onChange={() => { escolher("vou"); definir(""); }} /><span>Vou</span></label>
        <label><input type="radio" required checked={(resposta || anterior?.resposta) === "nao"} name={`rsvp-${id}`} onChange={() => { escolher("nao"); definir(""); }} /><span>Não vou</span></label>
      </div>
    </fieldset>
    <label><span><Music2 size={16} /> Sugestão de música <small>(opcional)</small></span><input disabled={expirou} placeholder="Nome da música e artista" maxLength={150} value={musica ?? anterior?.musica ?? ""} onChange={e => { sugerir(e.target.value); definir(""); }} /></label>
    {!expirou && <button className="botao" type="submit">{anterior ? "Salvar alteração" : "Salvar resposta"} <ArrowRight size={17} /></button>}
    <p className="status-inline" role="status">{expirou ? `O prazo de confirmação terminou em ${prazoCurto}.` : mensagem}</p>
  </form>;
}

export function Presenca() {
  const { convite } = useEstado();
  if (!convite) return <Restrito foto={fotos.presenca} />;

  return <><CabecalhoPagina titulo="Confirmação de presença" foto={fotos.presenca} texto={`Responda até ${prazoEmExtenso}.`} voltar={["/evento", "O casamento"]} />
    <div className="secao corpo">
      <div className="prazo"><Clock3 size={17} /> Você pode atualizar sua resposta até o fim do prazo.</div>
      <div className={`respostas ${convites[convite].pessoas.length > 1 ? "respostas-duplas" : ""}`}>{convites[convite].pessoas.map(pessoa => <Responder key={pessoa.id} id={pessoa.id} nome={pessoa.nome} />)}</div>
      <Agenda />
    </div></>;
}
