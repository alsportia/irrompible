import { Suspense } from "react";
import { StrengthExerciseLog } from "@/components/strength/StrengthClient";

export default function BilboExercisePage() {
  return (
    <Suspense>
      <StrengthExerciseLog />
    </Suspense>
  );
}
