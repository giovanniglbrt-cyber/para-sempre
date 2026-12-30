import Link from "next/link";
import { CabecalhoPagina } from "@/features/interface";
import { fotos } from "@/features/conteudo";
export default function NotFound() {
  return <><CabecalhoPagina titulo="Página indisponível" foto={fotos.abertura} texto="Confira o endereço ou volte ao início." /><div className="secao corpo"><Link className="botao" href="/">Voltar ao início</Link></div></>;
}
