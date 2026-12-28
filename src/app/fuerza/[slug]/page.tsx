import { Suspense } from "react";
import { notFound } from "next/navigation";
import { StrengthDay } from "@/components/strength/StrengthClient";
import { getStrengthRoutine } from "@/lib/strengthRoutines";

export default async function StrengthRoutinePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!getStrengthRoutine(slug)) notFound();
  return (
    <Suspense>
      <StrengthDay slug={slug} />
    </Suspense>
  );
}
