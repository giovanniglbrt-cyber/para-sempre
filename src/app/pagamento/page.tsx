import { Suspense } from "react";
import { PedidoRota } from "@/features/presentes/pedido-rota";
import { CabecalhoPagina } from "@/features/interface";
import { fotos } from "@/features/conteudo";

export const metadata = { title: "Pagamento" };

export default function Page() {
  return <Suspense fallback={<CabecalhoPagina titulo="Pagamento" foto={fotos.pagamento} texto="Carregando pedido…" />}>
    <PedidoRota tela="pagamento" />
  </Suspense>;
}
