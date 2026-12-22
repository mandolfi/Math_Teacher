import WiederholenInner from "./WiederholenInner";
import { parseGradeParam } from "@/lib/classes";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ klasse?: string }>;
}) {
  const { klasse } = await searchParams;
  return <WiederholenInner key={klasse ?? "saved"} initialGrade={klasse ? parseGradeParam(klasse) : undefined} />;
}
