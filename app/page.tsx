import { Suspense } from "react";
import { KanbanBoard } from "@/components/KanbanBoard";

export default function Home() {
  return (
    <Suspense>
      <KanbanBoard />
    </Suspense>
  );
}
