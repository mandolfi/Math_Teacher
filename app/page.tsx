import HomeInner from "./HomeInner";
import { parseGradeParam } from "@/lib/classes";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ klasse?: string }>;
}) {
  const { klasse } = await searchParams;
  return <HomeInner key={klasse ?? "saved"} initialGrade={klasse ? parseGradeParam(klasse) : undefined} />;
}
