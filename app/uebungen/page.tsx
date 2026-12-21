import UebungenInner from "./UebungenInner";

export default async function Uebungen({
  searchParams,
}: {
  searchParams: Promise<{ block?: string }>;
}) {
  const { block } = await searchParams;
  return <UebungenInner initialBlock={block ?? "all"} />;
}
