import { Suspense } from "react";
import { notFound } from "next/navigation";
import { StrengthExerciseLog } from "@/components/strength/StrengthClient";
import { getStrengthRoutine } from "@/lib/strengthRoutines";

export default async function StrengthExercisePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!getStrengthRoutine(slug)) notFound();
  return (
    <Suspense>
      <StrengthExerciseLog slug={slug} />
    </Suspense>
  );
}
