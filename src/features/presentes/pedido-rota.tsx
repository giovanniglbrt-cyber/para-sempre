"use client";

import { useSearchParams } from "next/navigation";
import { PagamentoTela } from "./checkout";
import { Agradecimento } from "./agradecimento";

export function PedidoRota({ tela }: { tela: "pagamento" | "agradecimento" }) {
  const id = useSearchParams().get("pedido") ?? "";
  return tela === "pagamento" ? <PagamentoTela id={id} /> : <Agradecimento id={id} />;
}
