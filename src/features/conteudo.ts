import { cidadeEvento, horarioCerimonia, horarioConvite, localEvento, mesDoEvento } from "./programacao";

export const nomes = "Giovanni & Paloma";

export const convites = {
  "convidada-demo": { papel: "convidado", pessoas: [{ id: "lia", nome: "Lia Almeida" }] },
  "padrinhos-demo": { papel: "padrinhos", pessoas: [{ id: "nina", nome: "Nina Duarte" }, { id: "leo", nome: "Léo Ramos" }] },
} as const;

export type Convite = keyof typeof convites;
export type Perfil = "publico" | "noivos" | (typeof convites)[Convite]["papel"];

export function conviteValido(token: string): token is Convite {
  return Object.hasOwn(convites, token);
}

export const fotos = {
  abertura: "img_0146",
  mobile: "81e172da-6cb9-47ff-8fc8-4fe45806d843",
  convite: "img_1387",
  evento: "img_0192",
  presenca: "img_0055",
  padrinhos: "img_1393",
  carrinho: "img_2158",
  pagamento: "img_1279",
  obrigado: "img_3107",
  painel: "img_2027",
  quiz: "img_2360",
  mural: "img_2693",
  galeria: [
    "81e172da-6cb9-47ff-8fc8-4fe45806d843", "adcac200-9fc1-4d89-95e3-7b3a4dcffea9",
    "ca56ffde-9f0b-43e3-8503-1c98d2909d77", "img_0055", "img_0146", "img_0192", "img_0859",
    "img_1279", "img_1385", "img_1387", "img_1393", "img_1395", "img_2027", "img_2158",
    "img_2360", "img_2498", "img_2529", "img_2531", "img_2693", "img_3107"
  ],
};

export const perguntas = [
  { pergunta: "Qual é o nome do lugar que vai receber nossa festa?", opcoes: [localEvento, "Vila do Lago", "Casa das Flores"], correta: 0 },
  { pergunta: "Em qual cidade vamos nos casar?", opcoes: ["Santos", cidadeEvento, "Ribeirão Preto"], correta: 1 },
  { pergunta: "Em que mês vai acontecer o casamento?", opcoes: ["Março", "Agosto", mesDoEvento], correta: 2 },
  { pergunta: "A que horas começa a cerimônia?", opcoes: [horarioConvite, horarioCerimonia, "20h"], correta: 1 },
];
