import { Suspense } from "react";
import { StrengthDay } from "@/components/strength/StrengthClient";

export default function BilboDayPage() {
  return (
    <Suspense>
      <StrengthDay />
    </Suspense>
  );
}
