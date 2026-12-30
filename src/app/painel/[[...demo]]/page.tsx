import { notFound } from "next/navigation";
import { Painel } from "@/features/painel";

export const metadata = { title: "Painel dos noivos" };
export const dynamicParams = false;

export function generateStaticParams() {
  return [{ demo: [] }, { demo: ["demo"] }];
}

export default async function Page({ params }: PageProps<"/painel/[[...demo]]">) {
  const { demo } = await params;
  if (demo && (demo.length !== 1 || demo[0] !== "demo")) notFound();
  return <Painel demo={demo?.[0] === "demo"} />;
}
