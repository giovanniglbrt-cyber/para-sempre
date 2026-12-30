"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, Trophy } from "lucide-react";
import { CabecalhoPagina, Restrito } from "./interface";
import { convites, fotos, perguntas } from "./conteudo";
import { useEstado } from "./estado";
import { useSom } from "./audio/audio-provider";

export function Quiz() {
  const { convite } = useEstado();
  if (!convite) return <Restrito foto={fotos.quiz} />;
  return <QuizJogo key={convite} pessoas={convites[convite].pessoas} />;
}

function QuizJogo({ pessoas }: { pessoas: readonly { id: string; nome: string }[] }) {
  const { dados, editar } = useEstado();
  const { tocar } = useSom();
  const [pessoaId, escolherPessoa] = useState(pessoas[0].id);
  const [respostas, definirRespostas] = useState<number[]>([]);
  const [escolha, escolher] = useState<number | null>(null);
  const [pontuacao, definirPontuacao] = useState<number | null>(null);
  const pergunta = perguntas[respostas.length];
  const pessoa = pessoas.find(p => p.id === pessoaId) ?? pessoas[0];
  const ranking = Object.values(dados.quiz).sort((a, b) => b.pontos - a.pontos || a.quando - b.quando);
  const reiniciar = () => { definirRespostas([]); escolher(null); definirPontuacao(null); };

  function avancar(e: FormEvent) {
    e.preventDefault();
    if (escolha === null) return;
    tocar("acao");
    const novas = [...respostas, escolha];
    escolher(null);
    if (novas.length < perguntas.length) { definirRespostas(novas); return; }
    const pontos = novas.filter((valor, i) => perguntas[i].correta === valor).length;
    editar(d => {
      if (d.quiz[pessoa.id]?.pontos >= pontos) return d;
      return { ...d, quiz: { ...d.quiz, [pessoa.id]: { ...pessoa, pontos, quando: Date.now() } } };
    });
    definirPontuacao(pontos);
  }

  return <><CabecalhoPagina titulo="O quiz dos noivos" foto={fotos.quiz} texto="Quanto você sabe sobre o nosso casamento? O primeiro lugar ganha um prêmio na festa." voltar={["/", "Início"]} />
    <div className="secao corpo layout-form">
      <section className="quiz-jogo">
        {pontuacao === null ? <form className="fluxo" onSubmit={avancar}>
          {pessoas.length > 1 && respostas.length === 0 && <label className="campos">Quem vai jogar?<select value={pessoaId} onChange={e => { escolherPessoa(e.target.value); reiniciar(); }}>{pessoas.map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}</select></label>}
          <div className="quiz-passo"><span>Pergunta {respostas.length + 1} de {perguntas.length}</span><progress max={perguntas.length} value={respostas.length + 1} aria-label="Progresso do quiz" /></div>
          <fieldset><legend className="pergunta">{pergunta.pergunta}</legend><div className="quiz-opcoes">
            {pergunta.opcoes.map((opcao, i) => <label key={opcao}><input type="radio" name="resposta-quiz" checked={escolha === i} onChange={() => escolher(i)} required /><span>{opcao}</span></label>)}
          </div></fieldset>
          <button type="submit" className="botao" disabled={escolha === null}>{respostas.length + 1 === perguntas.length ? "Ver minha pontuação" : "Próxima pergunta"} <ArrowRight size={17} /></button>
        </form> : <div className="resultado-quiz" role="status"><Trophy size={34} /><h2>{pessoa.nome}, você acertou {pontuacao} de {perguntas.length}!</h2><p>O ranking guarda sua melhor pontuação.</p><div className="grupo"><button className="botao" onClick={reiniciar}>Jogar novamente</button><Link className="link-texto" href="/">Voltar à Home</Link></div></div>}
      </section>
      <aside className="resumo"><h2>Ranking</h2>{ranking.length > 0 ? <ol className="lista-ranking">{ranking.map(p => <li key={p.id}><span>{p.nome}</span><strong>{p.pontos} pts</strong></li>)}</ol> : <p>Jogue para inaugurar a classificação.</p>}</aside>
    </div></>;
}
