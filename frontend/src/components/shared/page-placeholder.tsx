import type { ReactNode } from "react";

export function PagePlaceholder({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <main className="p-8">
      <h1 className="text-2xl font-semibold">{title}</h1>
      {children}
    </main>
  );
}
