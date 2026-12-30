"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowDown, ArrowRight, CalendarDays, Heart, Images, MapPin, Trophy, Users } from "lucide-react";
import { fotos } from "./conteudo";
import { cidadeEvento, dataDoEvento, eventoData, inicioPrevisao } from "./programacao";
import { caminhoPublico } from "./caminho-publico";
import { Foto, PainelModal, VideoTemporario } from "./interface";
import { Carrossel } from "./presentes/presentes";
import { rankingPresentes, useEstado } from "./estado";

const abertas = [
  { id: "img_0859", texto: "Giovanni e Paloma ao ar livre" },
  { id: "img_2529", texto: "Anel do casal em uma caixa de veludo" },
  { id: "img_1387", texto: "Giovanni e Paloma juntos no mirante" },
];

function Contagem() {
  const [dias, definir] = useState<number | null>(null);
  useEffect(() => {
    const atualizar = () => definir(Math.max(0, Math.ceil((Date.parse(eventoData) - Date.now()) / 86_400_000)));
    atualizar();
    const timer = window.setInterval(atualizar, 60_000);
    return () => window.clearInterval(timer);
  }, []);
  return <span className="contagem"><CalendarDays size={17} /> {dataDoEvento} {dias !== null && dias > 0 && <span>· faltam {dias} dias</span>}</span>;
}

export function Home() {
  const { perfil, dados } = useEstado();
  const reservado = perfil === "convidado" || perfil === "padrinhos";
  const [galeriaAberta, abrirGaleria] = useState(false);
  const agora = new Date();
  const dentroDaPrevisao = agora >= new Date(inicioPrevisao) && agora <= new Date(eventoData);
  const quiz = Object.values(dados.quiz).sort((a, b) => b.pontos - a.pontos || a.quando - b.quando);
  const ranking = rankingPresentes(dados);
  const confirmados = Object.values(dados.respostas).filter(item => item.resposta === "vou").length;

  return <>
    <section className="home-hero" aria-labelledby="titulo-home">
      <div className="abertura-retrato">
        <picture>
          <source media="(max-width: 700px)" srcSet={caminhoPublico(`/fotos/${fotos.mobile}-960.webp`)} />
          <img src={caminhoPublico(`/fotos/${fotos.abertura}-1600.webp`)} alt="Giovanni e Paloma juntos ao ar livre" fetchPriority="high" />
        </picture>
      </div>
      <div className="abertura-texto">
        <div className="sinal"><span /><Heart size={16} strokeWidth={1.3} /><span /></div>
        <h1 id="titulo-home">Giovanni <em>&amp;</em><br />Paloma</h1>
        {reservado ? <Contagem /> : <p>Que bom dividir este momento com você.</p>}
        <div className="abertura-links">
          <Link href={reservado ? "/evento" : "/#presentes"} className="botao botao-claro">
            {reservado ? "Ver o casamento" : "Ver os presentes"} <ArrowRight size={18} />
          </Link>
          <Link href="/#historia" className="abertura-ancora">Nossa história <ArrowDown size={15} /></Link>
        </div>
      </div>
    </section>
    {reservado && <section className="secao reservado-home" aria-labelledby="bem-vindo">
      <div className="reservado-info">
        <span className="perfil-tag"><Heart size={15} /> Acesso por convite · demonstração</span>
        <h2 id="bem-vindo">Que bom ter você aqui.</h2>
        <p>O dia está chegando. Veja os detalhes da festa e conte pra gente se você vai.</p>
        <div className="grupo"><Link className="botao" href="/presenca">Responder ao convite <ArrowRight size={17} /></Link><Link className="botao botao-borda" href="/evento"><MapPin size={16} /> Local e horários</Link></div>
        <p className="contador-convidados"><Users size={17} /> {confirmados} {confirmados === 1 ? "presença confirmada" : "presenças confirmadas"} nesta demonstração</p>
      </div>
      <VideoTemporario tipo="boas-vindas" />
      {dentroDaPrevisao && <p className="aviso">Previsão para {cidadeEvento} · os dados do tempo ainda aguardam integração.</p>}
    </section>}
    <section className="secao presentes-home" id="presentes" aria-labelledby="titulo-presentes">
      <header className="cabecalho-secao"><div><h2 id="titulo-presentes">Lista de presentes</h2><p>Escolha uma parte do nosso casamento para presentear.</p></div><span className="linha-decorativa" /></header>
      <Carrossel />
    </section>
    <section className="historia" id="historia" aria-labelledby="titulo-historia">
      <div className="secao historia-conteudo">
        <div className="historia-texto"><div className="sinal"><span /><Heart size={16} strokeWidth={1.3} /><span /></div>
          <h2 id="titulo-historia">Nossa história</h2>
          <p>Tem coisas que a gente conta melhor com fotos. Aqui estão alguns dos nossos momentos favoritos juntos, das paisagens que dividimos ao anel que marca o próximo capítulo.</p>
          <p>Agora estamos preparando o nosso casamento e queremos dividir essa alegria com você.</p>
          <button className="botao botao-borda" onClick={() => abrirGaleria(true)}><Images size={17} /> Abrir nosso álbum</button>
        </div>
        <div className="trio-fotos">{abertas.map(({ id, texto }) => <Foto key={id} id={id} alt={texto} tamanhos="(max-width: 700px) 40vw, 20vw" />)}</div>
      </div>
    </section>
    {reservado && <section className="secao rankings">
      <div><Trophy size={25} /><h2>Ranking do quiz</h2>{quiz.length ? <ol>{quiz.slice(0, 5).map(item => <li key={item.id}><span>{item.nome}</span><strong>{item.pontos} pontos</strong></li>)}</ol> : <p>As pontuações aparecem aqui após a primeira partida.</p>}<Link className="link-texto" href="/quiz">Jogar o quiz <ArrowRight size={16} /></Link></div>
      <div><Heart size={25} /><h2>Agradecimentos</h2>{ranking.length ? <ol>{ranking.map(nome => <li key={nome}>{nome}</li>)}</ol> : <p>Os nomes autorizados aparecem aqui após as contribuições.</p>}<Link className="link-texto" href="/mural">Escrever no mural <ArrowRight size={16} /></Link></div>
    </section>}
    {galeriaAberta && <PainelModal titulo="Nosso álbum" fechar={() => abrirGaleria(false)} className="album-modal"><div className="album-grid">{fotos.galeria.map((id, index) => <Foto id={id} key={id} alt={id === "img_2529" ? "O anel" : `Foto ${index + 1} de Giovanni e Paloma`} tamanhos="(max-width: 700px) 38vw, 200px" />)}</div></PainelModal>}
  </>;
}
