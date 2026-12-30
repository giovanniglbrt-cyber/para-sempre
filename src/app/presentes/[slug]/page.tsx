import { notFound } from "next/navigation";
import { presentes, presente } from "@/features/presentes/catalogo";
import { PaginaPresente } from "@/features/presentes/presentes";
export const dynamicParams = false;
export function generateStaticParams() { return presentes.map(p => ({ slug: p.slug })); }
export default async function Page({ params }: PageProps<"/presentes/[slug]">) {
  const item = presente((await params).slug);
  if (!item) notFound();
  return <PaginaPresente item={item} />;
}
