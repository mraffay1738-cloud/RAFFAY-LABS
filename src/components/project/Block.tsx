/** Numbered case-study section: label column + content column. */
export function Block({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <section className="grid grid-cols-12 gap-x-4 gap-y-4 border-t border-ink pt-4">
      <h2 className="label-mono col-span-12 flex gap-3 md:col-span-3">
        <span className="text-ink-3">{n}</span>
        {title}
      </h2>
      <div className="col-span-12 md:col-span-9">{children}</div>
    </section>
  );
}
