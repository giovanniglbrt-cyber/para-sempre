"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import QRCode from "qrcode";
import { ArrowRight, Check, Clock3, Copy, CreditCard, Minus, Plus, QrCode, ShoppingBag, Trash2, XCircle } from "lucide-react";
import { convites, fotos } from "@/features/conteudo";
import { CabecalhoPagina } from "@/features/interface";
import { itensTotal, useEstado, type Identidade, type Item, type Metodo } from "@/features/estado";
import { useSom } from "@/features/audio/audio-provider";
import { presente, reais } from "./catalogo";

const voltarPresentes: [string, string] = ["/#presentes", "Lista de presentes"];

export function QR({ valor, alt }: { valor: string; alt: string }) {
  const [svg, definirSvg] = useState("");
  useEffect(() => {
    let ativo = true;
    definirSvg("");
    void QRCode.toDataURL(valor, { width: 220, margin: 3, color: { dark: "#25382d", light: "#ffffff" } }).then(dado => { if (ativo) definirSvg(dado); }).catch(() => definirSvg(""));
    return () => { ativo = false; };
  }, [valor]);
  return svg ? <img className="qr" src={svg} alt={alt} width={160} height={160} /> : <span className="qr qr-vazio" role="status">Preparando QR Code</span>;
}

function Metodos({ valor, escolher }: { valor: Metodo; escolher: (m: Metodo) => void }) {
  return <fieldset className="metodos"><legend>Forma de pagamento</legend>
    <label><input type="radio" name="metodo" checked={valor === "pix"} onChange={() => escolher("pix")} /><span><QrCode size={21} /> Pix</span></label>
    <label><input type="radio" name="metodo" checked={valor === "cartao"} onChange={() => escolher("cartao")} /><span><CreditCard size={21} /> Cartão de crédito</span></label>
  </fieldset>;
}

function Resumo({ itens, children }: { itens: Item[]; children?: ReactNode }) {
  return <aside className="resumo"><h2>Resumo</h2><ul>{itens.map(i => <li key={i.slug + i.valor}><span>{i.quantidade} × {presente(i.slug)?.nome}</span><strong>{reais(i.valor * i.quantidade)}</strong></li>)}</ul>
    <div className="resumo-total"><span>Total</span><strong>{reais(itensTotal(itens))}</strong></div>{children}</aside>;
}

export function Carrinho() {
  const { dados, convite, editar, criarPedido } = useEstado();
  const { tocar } = useSom();
  const router = useRouter();
  const [metodo, escolher] = useState<Metodo>("pix");
  const [identidade, editarIdentidade] = useState<Identidade>({ nome: "", recado: "", indicacao: "", oculto: false });
  const [nomeConvite, escolherNome] = useState("");
  const [erro, definirErro] = useState("");
  const pessoas = convite ? convites[convite].pessoas : [];
  const atualizarCampo = (campo: keyof Identidade, valor: string | boolean) => editarIdentidade(atual => ({ ...atual, [campo]: valor }));
  const editarItem = (item: Item, delta: number) => {
    tocar("acao");
    editar(d => ({ ...d, itens: d.itens.flatMap(i => i.slug === item.slug && i.valor === item.valor ?
      i.quantidade + delta > 0 ? [{ ...i, quantidade: i.quantidade + delta }] : [] : [i]) }));
  };
  const pagar = (evento: FormEvent) => {
    evento.preventDefault();
    const nome = pessoas.length ? nomeConvite || pessoas.map(p => p.nome).join(" e ") : identidade.nome.trim();
    const id = criarPedido(metodo, { nome, recado: identidade.recado.trim(), indicacao: convite ? "" : identidade.indicacao.trim(), oculto: identidade.oculto });
    if (!id) { definirErro("Adicione um presente antes de continuar."); return; }
    tocar("iniciar");
    router.push(`/pagamento?pedido=${encodeURIComponent(id)}`);
  };

  return <><CabecalhoPagina titulo="Seu carrinho" foto={fotos.carrinho} voltar={voltarPresentes} texto="Reúna seus presentes e deixe um carinho para o casal." />
    <div className="secao corpo">
      {!dados.itens.length ? <section className="vazio"><ShoppingBag size={35} strokeWidth={1.4} /><h2>Seu carrinho está vazio</h2><p>Escolha um presente para começar.</p><Link className="botao" href="/#presentes">Ver os presentes <ArrowRight size={16} /></Link></section> :
      <form className="layout-form" onSubmit={pagar}>
        <div className="fluxo">
          <section><h2>Seus presentes</h2><ul className="lista-itens">{dados.itens.map(item => <li key={item.slug + item.valor}>
            <div><Link href={`/presentes/${item.slug}`}><strong>{presente(item.slug)?.nome}</strong></Link><small>{reais(item.valor)} por contribuição</small></div>
            <div className="quantidade"><button type="button" className="icone" aria-label={`Diminuir ${presente(item.slug)?.nome}`} onClick={() => editarItem(item, -1)}><Minus size={16} /></button><span>{item.quantidade}</span><button type="button" className="icone" aria-label={`Aumentar ${presente(item.slug)?.nome}`} onClick={() => editarItem(item, 1)}><Plus size={16} /></button></div>
            <button type="button" className="icone" aria-label={`Remover ${presente(item.slug)?.nome}`} onClick={() => editarItem(item, -item.quantidade)}><Trash2 size={17} /></button>
          </li>)}</ul></section>
          <section className="campos"><h2>Seu recado</h2>
            {pessoas.length > 1 ? <label>Contribuir em nome de<select value={nomeConvite} onChange={e => escolherNome(e.target.value)}><option value="">Os dois padrinhos</option>{pessoas.map(p => <option key={p.id}>{p.nome}</option>)}</select></label> :
            pessoas.length === 1 ? <p>Contribuição em nome de <strong>{pessoas[0].nome}</strong>.</p> :
            <label>Seu nome <small>(opcional)</small><input maxLength={80} value={identidade.nome} onChange={e => atualizarCampo("nome", e.target.value)} autoComplete="off" /></label>}
            {!convite && <label>Quem te trouxe a nós? <small>(opcional)</small><input maxLength={120} value={identidade.indicacao} onChange={e => atualizarCampo("indicacao", e.target.value)} autoComplete="off" /></label>}
            <label>Mensagem para o casal <small>(opcional)</small><textarea maxLength={500} rows={3} value={identidade.recado} onChange={e => atualizarCampo("recado", e.target.value)} /></label>
            <label className="checkbox"><input type="checkbox" checked={identidade.oculto} onChange={e => atualizarCampo("oculto", e.target.checked)} /> Ocultar meu nome nas listas públicas</label>
          </section>
          <Metodos valor={metodo} escolher={valor => { escolher(valor); tocar("acao"); }} />
        </div>
        <Resumo itens={dados.itens}>
          <p className="aviso">Ambiente de demonstração. Nenhuma cobrança será feita.</p>
          <button className="botao botao-largo" type="submit">Continuar para {metodo === "pix" ? "o Pix" : "o cartão"} <ArrowRight size={17} /></button>
          <span className="status-inline" role="alert">{erro}</span>
        </Resumo>
      </form>}
    </div></>;
}

export function PagamentoTela({ id }: { id: string }) {
  const { dados, pronto, resolver, trocarMetodo, editar } = useEstado();
  const { tocar } = useSom();
  const router = useRouter();
  const [status, definirStatus] = useState("");
  const pedido = dados.pedidos[id];
  const pix = pedido?.metodo === "pix";
  const pixDemo = `PIX-DEMONSTRACAO-GP:${id.slice(0, 8)}:${itensTotal(pedido?.itens ?? [])}`;

  function confirmar() {
    const novo = resolver(id, "confirmado");
    if (!novo) return;
    tocar("confirmar", novo.conquistas.length ? () => tocar("meta") : undefined);
    router.push(`/agradecimento?pedido=${encodeURIComponent(id)}`);
  }
  async function copiar() {
    try { await navigator.clipboard.writeText(pixDemo); definirStatus("Código de teste copiado."); tocar("acao"); }
    catch { definirStatus("Selecione o código de teste e copie manualmente."); }
  }
  function voltarCarrinho() {
    if (pedido?.estado === "confirmado") return;
    editar(d => {
      const atual = d.pedidos[id];
      if (!atual || atual.estado === "confirmado") return d;
      const itens = [...d.itens];
      for (const item of atual.itens) {
        const i = itens.findIndex(a => a.slug === item.slug && a.valor === item.valor);
        if (i < 0) itens.push(item); else itens[i] = { ...itens[i], quantidade: itens[i].quantidade + item.quantidade };
      }
      const pedidos = { ...d.pedidos };
      delete pedidos[id];
      return { ...d, itens, pedidos };
    });
    router.push("/carrinho");
  }

  return <><CabecalhoPagina titulo="Pagamento" foto={fotos.pagamento} voltar={voltarPresentes} texto="Escolha o resultado deste pagamento de demonstração." />
    <div className="secao corpo">
    {!pronto ? <p role="status">Carregando pedido…</p> : !pedido ? <div className="vazio"><h2>Pedido indisponível neste navegador</h2><Link className="botao" href="/carrinho">Abrir carrinho</Link></div> :
    <div className="layout-form"><div className="fluxo">
      {pedido.estado === "confirmado" ? <><p className="aviso sucesso"><Check size={18} /> Pagamento confirmado</p><Link href={`/agradecimento?pedido=${encodeURIComponent(id)}`} className="botao">Ver agradecimento <ArrowRight size={17} /></Link></> : <>
        <Metodos valor={pedido.metodo} escolher={valor => { trocarMetodo(id, valor); definirStatus(""); tocar("iniciar"); }} />
        <section className="metodo-painel">
          <h2>{pix ? "Pix de teste" : "Cartão de teste"}</h2>
          <p className={pedido.estado === "pendente" ? "aviso" : "aviso erro"} role="status">
            {pedido.estado === "pendente" ? <><Clock3 size={17} /> Aguardando confirmação simulada</> : <><XCircle size={17} /> {pedido.estado === "expirado" ? "Pix simulado expirado" : "Cartão simulado recusado"}</>}
          </p>
          {pedido.estado === "pendente" && (pix ?
            <div className="pix-detalhes"><QR valor={pixDemo} alt="QR Code do Pix de demonstração, sem validade bancária" /><div className="campos"><p>O QR Code e o código abaixo são ilustrativos.</p><label>Pix Copia e Cola <input readOnly value={pixDemo} onFocus={e => e.currentTarget.select()} /></label><button className="link-texto" onClick={copiar}><Copy size={16} /> Copiar código de teste</button><span className="status-inline" role="status">{status}</span></div></div> :
            <div className="cartao-demo"><CreditCard size={24} /><div><strong>Cartão demonstrativo · final 4242</strong><p>Compra à vista. Use os botões abaixo para simular o retorno do cartão.</p></div></div>)}
          {pedido.estado === "pendente" ? <div className="grupo simulacao-acoes">
            <button className="botao" onClick={confirmar}><Check size={17} /> {pix ? "Simular Pix confirmado" : "Simular cartão aprovado"}</button>
            <button className="botao botao-borda" onClick={() => { resolver(id, pix ? "expirado" : "recusado"); tocar("acao"); }}>{pix ? "Simular expiração" : "Simular cartão recusado"}</button>
          </div> : <button className="botao" onClick={() => { trocarMetodo(id, pedido.metodo); tocar("iniciar"); }}>Tentar novamente</button>}
        </section>
        <button className="link-texto" onClick={voltarCarrinho}>Voltar ao carrinho</button>
      </>}
      </div><Resumo itens={pedido.itens}><p className="aviso">Pagamento simulado · nenhuma cobrança real.</p></Resumo></div>}
    </div></>;
}
