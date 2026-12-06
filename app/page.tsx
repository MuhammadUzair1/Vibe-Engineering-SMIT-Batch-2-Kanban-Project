import { Suspense } from "react";
import { AuthenticatedApp } from "@/components/AuthenticatedApp";

export default function Home() {
  return (
    <Suspense>
      <AuthenticatedApp />
    </Suspense>
  );
}
