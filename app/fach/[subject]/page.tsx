import FachInner from "./FachInner";

export default async function FachSubjectPage({
  params, searchParams,
}: {
  params: Promise<{ subject: string }>;
  searchParams: Promise<{ klasse?: string }>;
}) {
  const { subject } = await params;
  const { klasse } = await searchParams;
  const grade = klasse === "6" ? 6 : 5;
  return <FachInner subject={subject} grade={grade} key={`${subject}-${grade}`} />;
}
