import SchulaufgabeInner from "./SchulaufgabeInner";

export default async function Schulaufgabe({
  searchParams,
}: {
  searchParams: Promise<{ block?: string }>;
}) {
  const { block } = await searchParams;
  return <SchulaufgabeInner initialBlock={block ?? "mixed"} />;
}
