"use client";

import { FormEvent, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function AuthScreen() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    const supabase = createClient();
    const result = isSignUp
      ? await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${location.origin}/auth/callback` } })
      : await supabase.auth.signInWithPassword({ email, password });
    setMessage(result.error ? result.error.message : isSignUp ? "Check your email to confirm your account." : "Signed in.");
  }

  return <main className="grid min-h-screen place-items-center bg-slate-950 p-6 text-slate-100">
    <form onSubmit={submit} className="w-full max-w-sm rounded-2xl bg-slate-900 p-7 shadow-2xl ring-1 ring-white/10">
      <h1 className="text-2xl font-bold">Meridian</h1><p className="mt-1 text-sm text-slate-400">{isSignUp ? "Create your private workspace." : "Sign in to your workspace."}</p>
      <label className="mt-6 block text-sm">Email<input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1.5 w-full rounded-lg bg-slate-800 px-3 py-2.5 outline-none ring-indigo-500 focus:ring-2" /></label>
      <label className="mt-4 block text-sm">Password<input required minLength={6} type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1.5 w-full rounded-lg bg-slate-800 px-3 py-2.5 outline-none ring-indigo-500 focus:ring-2" /></label>
      <button className="mt-6 w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold hover:bg-indigo-500">{isSignUp ? "Create account" : "Sign in"}</button>
      <button type="button" onClick={() => { setIsSignUp(!isSignUp); setMessage(""); }} className="mt-4 w-full text-sm text-indigo-300">{isSignUp ? "Already have an account? Sign in" : "Need an account? Sign up"}</button>
      {message && <p role="status" className="mt-4 text-sm text-slate-300">{message}</p>}
    </form>
  </main>;
}
