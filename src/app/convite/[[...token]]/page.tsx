import { notFound } from "next/navigation";
import { ConviteTela } from "@/features/convite";
import { convites } from "@/features/conteudo";

export const metadata = { title: "Convite" };
export const dynamicParams = false;

export function generateStaticParams() {
  return [{ token: [] }, ...Object.keys(convites).map(token => ({ token: [token] }))];
}

export default async function Page({ params }: PageProps<"/convite/[[...token]]">) {
  const { token } = await params;
  if (token && token.length > 1) notFound();
  return <ConviteTela token={token?.[0]} />;
}
