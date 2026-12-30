import { Suspense } from "react";
import { PedidoRota } from "@/features/presentes/pedido-rota";
import { CabecalhoPagina } from "@/features/interface";
import { fotos } from "@/features/conteudo";

export const metadata = { title: "Agradecimento" };

export default function Page() {
  return <Suspense fallback={<CabecalhoPagina titulo="Agradecimento" foto={fotos.obrigado} texto="Carregando pedido…" />}>
    <PedidoRota tela="agradecimento" />
  </Suspense>;
}
