"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { AudioLines, Heart, Mic, Square, X } from "lucide-react";
import { CabecalhoPagina, Restrito } from "./interface";
import { convites, fotos } from "./conteudo";
import { useEstado } from "./estado";
import { useSom } from "./audio/audio-provider";

function bancoDeAudio(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const pedido = indexedDB.open("gp-mural-local", 1);
    pedido.onupgradeneeded = () => pedido.result.createObjectStore("audios");
    pedido.onsuccess = () => resolve(pedido.result);
    pedido.onerror = () => reject(pedido.error);
  });
}

async function audioLocal(id: string, arquivo?: Blob): Promise<Blob | undefined> {
  const db = await bancoDeAudio();
  return new Promise((resolve, reject) => {
    const sessao = db.transaction("audios", arquivo ? "readwrite" : "readonly");
    const colecao = sessao.objectStore("audios");
    const pedido = arquivo ? colecao.put(arquivo, id) : colecao.get(id);
    sessao.oncomplete = () => { db.close(); resolve(arquivo ? undefined : pedido.result); };
    sessao.onerror = () => { db.close(); reject(sessao.error); };
    sessao.onabort = () => { db.close(); reject(sessao.error); };
  });
}

function AudioRecado({ id }: { id: string }) {
  const [url, definirUrl] = useState("");
  const [erro, definirErro] = useState(false);
  useEffect(() => {
    let ativo = true;
    let criado = "";
    void audioLocal(id).then(blob => {
      if (!ativo) return;
      if (!blob) { definirErro(true); return; }
      criado = URL.createObjectURL(blob);
      definirUrl(criado);
    }).catch(() => { if (ativo) definirErro(true); });
    return () => { ativo = false; if (criado) URL.revokeObjectURL(criado); };
  }, [id]);
  return url ? <audio controls src={url} preload="metadata" aria-label="Reproduzir recado em áudio" /> : <p>{erro ? "Áudio indisponível neste navegador." : "Carregando áudio…"}</p>;
}

export function Mural() {
  const { dados, convite, editar } = useEstado();
  const { tocar } = useSom();
  const [texto, escrever] = useState("");
  const [autor, definirAutor] = useState("");
  const [arquivo, anexar] = useState<Blob | null>(null);
  const [previsualizar, definirPrevia] = useState("");
  const [gravando, definirGravando] = useState(false);
  const [pedindo, definirPedindo] = useState(false);
  const [salvando, definirSalvando] = useState(false);
  const [status, definirStatus] = useState("");
  const gravador = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const tempo = useRef<number | null>(null);
  const ativo = useRef(true);
  const pessoas = convite ? convites[convite].pessoas : [];

  useEffect(() => {
    ativo.current = true;
    return () => {
      ativo.current = false;
      if (gravador.current?.state === "recording") gravador.current.stop();
      stream.current?.getTracks().forEach(t => t.stop());
      if (tempo.current !== null) clearTimeout(tempo.current);
    };
  }, []);

  useEffect(() => {
    if (!arquivo) { definirPrevia(""); return; }
    const url = URL.createObjectURL(arquivo);
    definirPrevia(url);
    return () => URL.revokeObjectURL(url);
  }, [arquivo]);

  async function gravar() {
    if (!window.MediaRecorder || !navigator.mediaDevices?.getUserMedia) { definirStatus("A gravação de áudio não está disponível neste navegador. Você pode escrever seu recado."); return; }
    definirPedindo(true);
    definirStatus("");
    try {
      const midia = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!ativo.current) { midia.getTracks().forEach(t => t.stop()); return; }
      stream.current = midia;
      const partes: Blob[] = [];
      const recorder = new MediaRecorder(midia);
      gravador.current = recorder;
      recorder.ondataavailable = e => { if (e.data.size) partes.push(e.data); };
      recorder.onstop = () => {
        if (tempo.current !== null) clearTimeout(tempo.current);
        midia.getTracks().forEach(t => t.stop());
        if (!ativo.current) return;
        definirGravando(false);
        const blob = new Blob(partes, { type: recorder.mimeType });
        if (blob.size) { anexar(blob); definirStatus("Gravação pronta para ouvir e publicar."); }
        else definirStatus("A gravação está vazia. Tente gravar novamente.");
      };
      recorder.start();
      definirGravando(true);
      definirStatus("Gravando. O limite é de 30 segundos.");
      tempo.current = window.setTimeout(() => { if (recorder.state === "recording") recorder.stop(); }, 30_000);
    } catch { stream.current?.getTracks().forEach(t => t.stop()); if (ativo.current) definirStatus("O microfone está indisponível. Você pode escrever seu recado."); }
    finally { if (ativo.current) definirPedindo(false); }
  }

  async function publicar(evento: FormEvent) {
    evento.preventDefault();
    const mensagem = texto.trim();
    if ((!mensagem && !arquivo) || gravando || salvando || !convite) return;
    definirSalvando(true);
    try {
      const id = crypto.randomUUID();
      if (arquivo) await audioLocal(id, arquivo);
      const nome = pessoas.find(p => p.id === autor)?.nome ?? pessoas[0].nome;
      editar(d => ({ ...d, mural: [{ id, nome, texto: mensagem, audio: !!arquivo, quando: Date.now() }, ...d.mural] }));
      escrever(""); anexar(null); definirStatus("Recado publicado nesta demonstração."); tocar("acao");
    } catch { definirStatus("Não foi possível salvar o recado neste navegador. Tente novamente."); }
    finally { definirSalvando(false); }
  }

  if (!convite) return <Restrito foto={fotos.mural} />;
  return <><CabecalhoPagina titulo="Mural de recados" foto={fotos.mural} texto="Deixe uma lembrança para a gente ler ou ouvir depois." voltar={["/", "Início"]} />
    <div className="secao corpo mural-layout">
      <form className="campos resposta" onSubmit={publicar}><h2>Seu recado</h2>
        {pessoas.length > 1 && <label>Assinar como<select value={autor || pessoas[0].id} onChange={e => definirAutor(e.target.value)}>{pessoas.map(p => <option value={p.id} key={p.id}>{p.nome}</option>)}</select></label>}
        <label>Mensagem<textarea rows={5} value={texto} maxLength={500} onChange={e => escrever(e.target.value)} /></label>
        <div className="grupo">
          {gravando ? <button className="botao botao-borda" type="button" onClick={() => gravador.current?.stop()}><Square size={16} /> Parar gravação</button> :
          <button className="botao botao-borda" disabled={pedindo || salvando} type="button" onClick={() => void gravar()}><Mic size={17} />{pedindo ? "Aguardando microfone…" : arquivo ? "Regravar áudio" : "Gravar áudio"}</button>}
          {arquivo && !gravando && <button className="link-texto" type="button" aria-label="Remover gravação" onClick={() => { anexar(null); definirStatus(""); }}><X size={17} /> Remover áudio</button>}
        </div>
        {previsualizar && !gravando && <audio controls src={previsualizar} aria-label="Ouvir gravação antes de publicar" />}
        <button className="botao" disabled={(!texto.trim() && !arquivo) || gravando || salvando || pedindo} type="submit"><Heart size={17} /> {salvando ? "Publicando…" : "Publicar recado"}</button>
        <p role="status" className="status-inline">{status}</p>
      </form>
      <section className="mural-recados"><h2>Recados</h2>
        {dados.mural.length ? dados.mural.map(recado => <article key={recado.id}><header><strong>{recado.nome}</strong>{recado.audio && <AudioLines size={17} />}</header>
          {recado.texto && <p>{recado.texto}</p>}{recado.audio && <AudioRecado id={recado.id} />}
        </article>) : <p>Seu recado pode inaugurar o mural.</p>}
      </section>
    </div></>;
}
