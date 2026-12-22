import UebungenInner from "./UebungenInner";
import { parseGradeParam } from "@/lib/classes";

export default async function Uebungen({
  searchParams,
}: {
  searchParams: Promise<{ block?: string; klasse?: string }>;
}) {
  const { block, klasse } = await searchParams;
  return (
    <UebungenInner key={`${klasse ?? "saved"}-${block ?? "all"}`}
      initialBlock={block ?? "all"}
      initialGrade={klasse ? parseGradeParam(klasse) : undefined}
    />
  );
}
