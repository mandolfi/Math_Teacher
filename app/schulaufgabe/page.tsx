import SchulaufgabeInner from "./SchulaufgabeInner";
import { parseGradeParam } from "@/lib/classes";

export default async function Schulaufgabe({
  searchParams,
}: {
  searchParams: Promise<{ block?: string; klasse?: string }>;
}) {
  const { block, klasse } = await searchParams;
  return (
    <SchulaufgabeInner key={`${klasse ?? "saved"}-${block ?? "mixed"}`}
      initialBlock={block ?? "mixed"}
      initialGrade={klasse ? parseGradeParam(klasse) : undefined}
    />
  );
}
