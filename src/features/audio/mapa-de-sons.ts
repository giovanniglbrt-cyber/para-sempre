export const efeitos = {
  acao: "acao", navegar: "navegacao", envelope: "envelope", abrir: "janela-abrir",
  fechar: "janela-fechar", iniciar: "pagamento-iniciar", confirmar: "pagamento-confirmado", meta: "meta-alcancada",
} as const;
export type Efeito = keyof typeof efeitos;

export function trilhaDaPagina(path: string) {
  const [, base, detalhe] = path.split("/");
  return !base ? "home" : base === "presentes" ? detalhe : base;
}
