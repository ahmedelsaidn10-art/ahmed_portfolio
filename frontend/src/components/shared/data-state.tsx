import { LoaderCircle, RotateCw } from "lucide-react";

export function PageLoading({ label }: { label: string }) {
  return <main className="data-state-page" role="status" aria-live="polite" aria-busy="true">
    <LoaderCircle className="data-state-spinner" size={28} aria-hidden="true" />
    <span>{label}</span>
  </main>;
}

export function PageLoadError({ title, description, retryLabel, onRetry }: { title: string; description: string; retryLabel: string; onRetry: () => void }) {
  return <main className="data-state-page" role="alert" aria-live="assertive">
    <section className="data-state-card">
      <h1>{title}</h1>
      <p>{description}</p>
      <button className="button-primary" type="button" onClick={onRetry}><RotateCw size={16} aria-hidden="true" />{retryLabel}</button>
    </section>
  </main>;
}

export function InlineLoading({ label }: { label: string }) {
  return <span className="inline-loading" role="status" aria-live="polite"><LoaderCircle className="data-state-spinner" size={16} aria-hidden="true" />{label}</span>;
}
