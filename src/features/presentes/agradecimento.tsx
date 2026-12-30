"use client";

import Link from "next/link";
import { ArrowRight, Gift, Heart } from "lucide-react";
import { fotos } from "@/features/conteudo";
import { CabecalhoPagina, VideoTemporario, type Estilo } from "@/features/interface";
import { useEstado } from "@/features/estado";
import { Agenda } from "@/features/agenda";
import { Progresso } from "./presentes";
import { presente } from "./catalogo";

const pontos = [{ x: 26, y: 28, atraso: 1.05 }, { x: 72, y: 21, atraso: 1.45 }, { x: 51, y: 37, atraso: 1.85 }];
const cores = ["#d99755", "#f4d886", "#e18f9f", "#f7f4de", "#a1c7ab"];

function Fogos({ confete }: { confete: boolean }) {
  return <div className="celebracao" aria-hidden="true">{pontos.map((p, j) => <div className="estouro" key={p.x}
    style={{ "--x": p.x + "%", "--y": p.y + "%", "--atraso": p.atraso + "s" } as Estilo}>
    <i className="foguete" />
    {Array.from({ length: 22 }, (_, i) => {
      const angulo = i * (2 * Math.PI / 22) + j * 0.2;
      const raio = 67 + i % 4 * 19;
      return <i key={i} className="centelha" style={{ "--dx": Math.cos(angulo) * raio + "px", "--dy": Math.sin(angulo) * raio + "px", "--cor": cores[(i + j) % cores.length] } as Estilo} />;
    })}
  </div>)}
  {confete && Array.from({ length: 36 }, (_, i) => <i className="confete" key={i} style={{ "--x": (i * 37 % 100) + "%", "--atraso": 5.02 + (i % 9) / 11 + "s", "--cor": cores[i % cores.length], "--dx": ((i % 12) - 6) * 12 + "px" } as Estilo} />)}
  </div>;
}

export function Agradecimento({ id }: { id: string }) {
  const { dados, pronto } = useEstado();
  const pedido = dados.pedidos[id];
  const confirmado = pedido?.estado === "confirmado";
  const nomesConquistas = pedido?.conquistas.map(slug => presente(slug)?.nome).join(", ");
  const contarFogos = confirmado && Date.now() - (pedido.confirmado ?? 0) < 12_000;

  return <div className="pagina-obrigado">
    <CabecalhoPagina titulo={confirmado ? "De coração, obrigado!" : "Agradecimento"} foto={fotos.obrigado}
      voltar={["/#presentes", "Lista de presentes"]} texto={confirmado && pedido.nome ? `${pedido.nome}, seu carinho faz parte do nosso dia.` : confirmado ? "Seu carinho faz parte do nosso dia." : undefined} />
    {contarFogos && <Fogos confete={pedido.conquistas.length > 0} />}
    <div className="secao corpo">
      {confirmado ? <div className="layout-form obrigado-conteudo">
        <div className="fluxo">
          <p className="aviso sucesso"><Heart size={17} /> Pagamento simulado confirmado</p>
          {nomesConquistas && <section className="conquista"><Gift size={26} /><h2>Meta conquistada!</h2><p>{pedido.nome ? `Parabéns, ${pedido.nome}! ` : "Parabéns! "}Seu presente completou a meta de {nomesConquistas}.</p></section>}
          {Array.from(new Set(pedido.itens.map(item => item.slug))).map(slug => {
            const item = presente(slug);
            return item && <div key={slug}><h3>{item.nome}</h3><Progresso item={item} /></div>;
          })}
          <div className="grupo"><Link className="botao" href="/#presentes">Voltar aos presentes <ArrowRight size={17} /></Link><Agenda /></div>
        </div><VideoTemporario tipo="obrigado" nome={pedido.nome} />
      </div> : <div className="vazio"><h2>{pronto ? "Aguardando pagamento confirmado" : "Carregando pedido…"}</h2>{pedido && <Link className="botao" href={`/pagamento?pedido=${encodeURIComponent(id)}`}>Voltar ao pagamento</Link>}</div>}
    </div>
  </div>;
}
