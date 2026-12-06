"use client";

import { useEffect, useState } from "react";
import { AuthChangeEvent, Session } from "@supabase/supabase-js";
import { AuthScreen } from "./AuthScreen";
import { KanbanBoard } from "./KanbanBoard";
import { createClient } from "@/lib/supabase/client";
import { loadBoard, saveBoard } from "@/lib/board-store";
import { BoardState } from "@/lib/types";

export function AuthenticatedApp() {
  const [session, setSession] = useState<Session | null>();
  const [board, setBoard] = useState<BoardState | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const supabase = createClient();
      supabase.auth.getSession().then(({ data }) => setSession(data.session));
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event: AuthChangeEvent, nextSession) => {
        setSession(nextSession); setBoard(null); setError("");
      });
      return () => subscription.unsubscribe();
    } catch (reason) {
      Promise.resolve().then(() => {
        setError(reason instanceof Error ? reason.message : "Supabase could not be initialized.");
        setSession(null);
      });
    }
  }, []);

  useEffect(() => {
    if (!session) return;
    loadBoard().then(setBoard).catch((reason: Error) => setError(reason.message));
  }, [session]);

  if (session === undefined) return null;
  if (error) return <main className="grid min-h-screen place-items-center p-6 text-center"><p>{error}</p></main>;
  if (!session) return <AuthScreen />;
  if (!board) return <main className="grid min-h-screen place-items-center text-sm text-slate-500">Loading your workspace…</main>;
  return <KanbanBoard initialBoard={board} onChange={(nextBoard) => saveBoard(nextBoard).catch((reason: Error) => setError(reason.message))} />;
}
