const dia = process.env.NEXT_PUBLIC_EVENTO_DATA || "2027-12-04";
const diaPrazo = process.env.NEXT_PUBLIC_EVENTO_PRAZO || "2027-11-20";
const horaConvite = process.env.NEXT_PUBLIC_EVENTO_CONVITE || "15:00";
const horaCerimonia = process.env.NEXT_PUBLIC_EVENTO_CERIMONIA || "16:00";
const fuso = "America/Sao_Paulo";

export const localEvento = process.env.NEXT_PUBLIC_EVENTO_LOCAL || "Local ilustrativo";
export const cidadeEvento = process.env.NEXT_PUBLIC_EVENTO_CIDADE || "São Paulo";
export const endereco = process.env.NEXT_PUBLIC_EVENTO_ENDERECO || "Parque Ibirapuera · São Paulo, SP · local de exemplo";
export const mapaBusca = process.env.NEXT_PUBLIC_EVENTO_MAPA || "Parque Ibirapuera, São Paulo, SP";
export const siteLocal = process.env.NEXT_PUBLIC_EVENTO_SITE || "";
export const eventoData = `${dia}T${horaConvite}:00-03:00`;
export const diaEvento = new Date(`${dia}T12:00:00-03:00`);
export const prazo = `${diaPrazo}T23:59:59-03:00`;
export const inicioPrevisao = new Date(Date.parse(`${dia}T00:00:00-03:00`) - 14 * 24 * 60 * 60 * 1000);
export const horarioConvite = horaConvite.replace(":00", "h");
export const horarioCerimonia = horaCerimonia.replace(":00", "h");

const extenso = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", year: "numeric", timeZone: fuso });
const semana = new Intl.DateTimeFormat("pt-BR", { weekday: "long", timeZone: fuso });
const curto = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeZone: fuso });
const mes = new Intl.DateTimeFormat("pt-BR", { month: "long", timeZone: fuso });
const inicialMaiuscula = (texto: string) => texto[0].toUpperCase() + texto.slice(1);

export const dataDoEvento = extenso.format(diaEvento);
export const dataComSemana = `${inicialMaiuscula(semana.format(diaEvento))}, ${dataDoEvento}`;
export const prazoEmExtenso = extenso.format(new Date(prazo));
export const prazoCurto = curto.format(new Date(prazo));
export const mesDoEvento = inicialMaiuscula(mes.format(diaEvento));
