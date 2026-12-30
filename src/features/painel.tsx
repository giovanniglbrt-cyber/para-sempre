"use client";

import { useEffect } from "react";
import { CreditCard, UserCheck, UserRoundX } from "lucide-react";
import { CabecalhoPagina, Restrito } from "./interface";
import { convites, fotos } from "./conteudo";
import { itensTotal, pedidosConfirmados, useEstado } from "./estado";
import { presente, reais } from "./presentes/catalogo";

const ficticios = Object.values(convites).flatMap(c => [...c.pessoas]);
const dataFormatada = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" });

export function Painel({ demo = false }: { demo?: boolean }) {
  const { dados, perfil, entrar } = useEstado();
  useEffect(() => { if (demo) entrar("noivos"); }, [demo, entrar]);
  if (perfil !== "noivos" && !demo) return <Restrito foto={fotos.painel} painel />;
  const respostas = Object.values(dados.respostas);
  const confirmaram = respostas.filter(r => r.resposta === "vou").length;
  const recusaram = respostas.length - confirmaram;
  const pedidos = pedidosConfirmados(dados).sort((a, b) => (b.confirmado ?? 0) - (a.confirmado ?? 0));

  return <><CabecalhoPagina titulo="Painel dos noivos" foto={fotos.painel} texto="Acompanhem as respostas e as contribuições desta demonstração." voltar={["/", "Início"]} />
    <div className="secao corpo painel-corpo">
      <div className="painel-metricas">
        <div><UserCheck size={22} /><strong>{confirmaram}</strong><span>Presenças confirmadas</span></div>
        <div><UserRoundX size={22} /><strong>{recusaram}</strong><span>Respostas negativas</span></div>
        <div><CreditCard size={22} /><strong>{pedidos.length}</strong><span>Pagamentos confirmados</span></div>
      </div>
      <section><h2>Confirmações de presença</h2><p id="ajuda-tabela-presencas" className="tabela-ajuda">Deslize a tabela para ver todas as colunas.</p><div className="tabela-rola" aria-describedby="ajuda-tabela-presencas" role="region" aria-label="Confirmações de presença" tabIndex={0}>
        <table><thead><tr><th scope="col">Pessoa</th><th scope="col">Resposta</th><th scope="col">Sugestão de música</th><th scope="col">Atualização</th></tr></thead>
        <tbody>{ficticios.map(pessoa => {
          const r = dados.respostas[pessoa.id];
          return <tr key={pessoa.id}><th scope="row">{pessoa.nome}</th><td>{r ? r.resposta === "vou" ? "Vou" : "Não vou" : "Sem resposta"}</td><td>{r?.musica || "—"}</td><td>{r ? dataFormatada.format(r.quando) : "—"}</td></tr>;
        })}</tbody></table>
      </div></section>
      <section><h2>Contribuições confirmadas</h2>{pedidos.length ? <><p id="ajuda-tabela-pedidos" className="tabela-ajuda">Deslize a tabela para ver todas as colunas.</p><div className="tabela-rola" aria-describedby="ajuda-tabela-pedidos" role="region" aria-label="Contribuições confirmadas" tabIndex={0}>
        <table><thead><tr><th scope="col">Contribuinte</th><th scope="col">Presentes</th><th scope="col">Método</th><th scope="col">Total</th><th scope="col">Quem te trouxe a nós?</th><th scope="col">Recado</th></tr></thead>
        <tbody>{pedidos.map(pedido => <tr key={pedido.id}><th scope="row">{pedido.nome || "Visitante"}{pedido.oculto && <small> · nome fora das listas públicas</small>}</th>
          <td>{Array.from(new Set(pedido.itens.map(item => presente(item.slug)?.nome))).join(", ")}</td><td>{pedido.metodo === "pix" ? "Pix" : "Cartão"}</td><td>{reais(itensTotal(pedido.itens))}</td><td>{pedido.indicacao || "—"}</td><td>{pedido.recado || "—"}</td></tr>)}</tbody></table>
      </div></> : <p className="aviso">Os pagamentos confirmados na demonstração aparecem aqui.</p>}</section>
    </div></>;
}
