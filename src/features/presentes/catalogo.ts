export const opcoes = [5000, 25000, 50000] as const;

export const presentes = [
  { slug: "lua-de-mel", nome: "Lua de mel", meta: 1000000, inicial: 255000, foto: "img_1279", posicao: "50% 41%", descricao: "Uma pausa para celebrar a dois, descobrir novos lugares e guardar outras tantas lembranças." },
  { slug: "vestido", nome: "Vestido da noiva", meta: 450000, inicial: 110000, foto: "img_2498", posicao: "50% 37%", descricao: "Uma contribuição para o vestido que vai acompanhar a Paloma até o altar." },
  { slug: "fotografo", nome: "Fotógrafo", meta: 350000, inicial: 125000, foto: "img_2027", posicao: "50% 42%", descricao: "Para guardar os abraços, os olhares e tudo o que a gente vai querer rever depois." },
  { slug: "maquiagem", nome: "Maquiagem da noiva", meta: 45000, inicial: 0, foto: "img_0055", posicao: "50% 37%", descricao: "Um cuidado especial para a Paloma enquanto se prepara para a cerimônia." },
  { slug: "cabelo", nome: "Cabelo da noiva", meta: 50000, inicial: 0, foto: "img_1387", posicao: "50% 31%", descricao: "Uma ajuda para o penteado e os preparativos da Paloma no dia da festa." },
  { slug: "terno", nome: "Terno do noivo", meta: 50000, inicial: 0, foto: "img_2158", posicao: "50% 35%", descricao: "Uma contribuição para o terno que o Giovanni vai vestir no dia do nosso sim." },
  { slug: "pacote-do-casamento", nome: "Pacote do Casamento", meta: 2190000, inicial: 840000, foto: "img_0146", posicao: "50% 42%", descricao: "O pacote contratado reúne local, buffet, bebidas, decoração, DJ, garçons e cerimonial. A barra parte de um valor inicial ilustrativo e avança com as contribuições confirmadas na demonstração." },
] as const;

export type Presente = (typeof presentes)[number];
export type Slug = Presente["slug"];

export function presente(slug?: string) { return presentes.find(item => item.slug === slug); }

const formatador = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 2, minimumFractionDigits: 0 });
export function reais(centavos: number) { return formatador.format(centavos / 100); }
