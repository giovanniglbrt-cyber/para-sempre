"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { convites, type Convite, type Perfil } from "./conteudo";
import { presente, type Slug } from "./presentes/catalogo";

export type Item = { slug: Slug; valor: number; quantidade: number };
export type Metodo = "pix" | "cartao";
export type Pagamento = "pendente" | "confirmado" | "recusado" | "expirado";
export type Identidade = { nome: string; recado: string; indicacao: string; oculto: boolean };
export type Pedido = Identidade & {
  id: string; itens: Item[]; metodo: Metodo; estado: Pagamento; convite: Convite | null;
  criado: number; confirmado?: number; conquistas: Slug[];
};
export type Resposta = { nome: string; resposta: "vou" | "nao"; musica: string; quando: number };
export type Pontos = { id: string; nome: string; pontos: number; quando: number };
export type Recado = { id: string; nome: string; texto: string; audio: boolean; quando: number };
type Dados = {
  itens: Item[]; pedidos: Record<string, Pedido>; respostas: Record<string, Resposta>;
  quiz: Record<string, Pontos>; mural: Recado[]; avisos: boolean;
};

const chaveDados = "gp.demo.dados.v1";
const chavePerfil = "gp.demo.acesso";
const inicial: Dados = { itens: [], pedidos: {}, respostas: {}, quiz: {}, mural: [], avisos: false };
type Acesso = Convite | "noivos" | null;

function carregarDados(): Dados {
  try {
    const raw = localStorage.getItem(chaveDados);
    return raw ? { ...inicial, ...JSON.parse(raw) } : inicial;
  } catch { return inicial; }
}
export function itensTotal(itens: Item[]) { return itens.reduce((soma, item) => soma + item.valor * item.quantidade, 0); }
export function pedidosConfirmados(dados: Dados) { return Object.values(dados.pedidos).filter(pedido => pedido.estado === "confirmado"); }
export function progresso(dados: Dados, slug: Slug) {
  const valores = pedidosConfirmados(dados).flatMap(pedido => pedido.itens.filter(item => item.slug === slug));
  return (presente(slug)?.inicial ?? 0) + itensTotal(valores);
}
export function nomesAutorizados(dados: Dados, slug: Slug) {
  return Array.from(new Set(pedidosConfirmados(dados).filter(p => !p.oculto && p.nome && p.itens.some(i => i.slug === slug)).map(p => p.nome)))
    .sort((a, b) => a.localeCompare(b, "pt-BR"));
}
export function rankingPresentes(dados: Dados) {
  const valores = new Map<string, number>();
  for (const p of pedidosConfirmados(dados)) {
    if (!p.oculto && p.nome) valores.set(p.nome, (valores.get(p.nome) ?? 0) + itensTotal(p.itens));
  }
  return Array.from(valores).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "pt-BR")).slice(0, 3).map(([nome]) => nome);
}

type Contexto = {
  dados: Dados; pronto: boolean; acesso: Acesso; perfil: Perfil; convite: Convite | null;
  entrar: (acesso: Acesso) => void; editar: (editar: (dados: Dados) => Dados) => void;
  colocar: (slug: Slug, valor: number) => void; criarPedido: (metodo: Metodo, identidade: Identidade) => string | null;
  resolver: (id: string, estado: Pagamento) => Pedido | null; trocarMetodo: (id: string, metodo: Metodo) => void;
};
const Context = createContext<Contexto | null>(null);

export function EstadoProvider({ children }: { children: ReactNode }) {
  const [dados, definirDados] = useState(inicial);
  const [pronto, definirPronto] = useState(false);
  const [acesso, definirAcesso] = useState<Acesso>(null);

  useEffect(() => {
    definirDados(carregarDados());
    try {
      const salvo = sessionStorage.getItem(chavePerfil);
      if (salvo === "noivos" || salvo === "convidada-demo" || salvo === "padrinhos-demo") definirAcesso(salvo);
    } catch { /* Ambiente sem armazenamento. */ }
    definirPronto(true);
    const atualizar = (evento: StorageEvent) => { if (evento.key === chaveDados) definirDados(carregarDados()); };
    window.addEventListener("storage", atualizar);
    return () => window.removeEventListener("storage", atualizar);
  }, []);

  const entrar = useCallback((novo: Acesso) => {
    definirAcesso(novo);
    try { if (novo) sessionStorage.setItem(chavePerfil, novo); else sessionStorage.removeItem(chavePerfil); } catch { /* A sessão atual continua em memória. */ }
  }, []);
  const editar = useCallback((mudanca: (estado: Dados) => Dados) => {
    const atual = carregarDados();
    const novo = mudanca(atual);
    if (novo === atual) return;
    localStorage.setItem(chaveDados, JSON.stringify(novo));
    definirDados(novo);
  }, []);

  const convite = acesso && acesso !== "noivos" ? acesso : null;
  const perfil: Perfil = convite ? convites[convite].papel : acesso === "noivos" ? "noivos" : "publico";
  const colocar = useCallback((slug: Slug, valor: number) => editar(d => {
    const existente = d.itens.some(i => i.slug === slug && i.valor === valor);
    const itens = existente ? d.itens.map(i => i.slug === slug && i.valor === valor ? { ...i, quantidade: i.quantidade + 1 } : i) : [...d.itens, { slug, valor, quantidade: 1 }];
    return { ...d, itens };
  }), [editar]);

  const criarPedido = useCallback((metodo: Metodo, identidade: Identidade) => {
    let id: string | null = null;
    editar(d => {
      if (!d.itens.length) return d;
      id = crypto.randomUUID();
      const pedido: Pedido = { ...identidade, id, itens: d.itens, metodo, convite, criado: Date.now(), estado: "pendente", conquistas: [] };
      return { ...d, itens: [], pedidos: { ...d.pedidos, [id]: pedido } };
    });
    return id;
  }, [convite, editar]);

  const resolver = useCallback((id: string, estado: Pagamento) => {
    let retorno: Pedido | null = null;
    editar(d => {
      const pedido = d.pedidos[id];
      if (!pedido || pedido.estado !== "pendente") return d;
      const conquistas = estado === "confirmado" ? Array.from(new Set(pedido.itens.map(i => i.slug))).filter(slug => {
        const meta = presente(slug)?.meta ?? 0;
        const antes = progresso(d, slug);
        return antes < meta && antes + itensTotal(pedido.itens.filter(i => i.slug === slug)) >= meta;
      }) : [];
      retorno = { ...pedido, estado, confirmado: estado === "confirmado" ? Date.now() : undefined, conquistas };
      return { ...d, pedidos: { ...d.pedidos, [id]: retorno } };
    });
    return retorno;
  }, [editar]);

  const trocarMetodo = useCallback((id: string, metodo: Metodo) => editar(d => {
    const pedido = d.pedidos[id];
    if (!pedido || pedido.estado === "confirmado") return d;
    return { ...d, pedidos: { ...d.pedidos, [id]: { ...pedido, metodo, estado: "pendente" } } };
  }), [editar]);

  const contexto = useMemo(() => ({ dados, pronto, acesso, perfil, convite, entrar, editar, colocar, criarPedido, resolver, trocarMetodo }), [dados, pronto, acesso, perfil, convite, entrar, editar, colocar, criarPedido, resolver, trocarMetodo]);
  return <Context.Provider value={contexto}>{children}</Context.Provider>;
}

export function useEstado() {
  const valor = useContext(Context);
  if (!valor) throw new Error("Estado da demonstração indisponível.");
  return valor;
}

export function elegivelAgenda(dados: Dados, convite: Convite | null) {
  return convite !== null && (convites[convite].pessoas.some(p => dados.respostas[p.id]?.resposta === "vou") || pedidosConfirmados(dados).some(p => p.convite === convite));
}
