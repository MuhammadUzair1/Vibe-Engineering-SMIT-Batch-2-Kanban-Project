import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Meridians | Kanban Board",
  description: "Focused single-board Kanban workspace for project execution.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-slate-100 text-slate-900 transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100">
        {children}
      </body>
    </html>
  );
}
