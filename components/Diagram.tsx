import type { Project } from "@/data/projects";

/** Architecture / signal-flow diagram built from a project's `diagram` data. */
export function Diagram({ diagram }: { diagram: Project["diagram"] }) {
  return (
    <figure className="card mt-6 p-5 sm:p-8">
      <ol className="flex flex-col gap-2 lg:flex-row lg:items-stretch">
        {diagram.stages.map((stage, i) => (
          <li key={stage.label} className="flex min-w-0 flex-1 flex-col gap-2 lg:flex-row lg:items-center">
            {i > 0 && (
              <span aria-hidden="true" className="rotate-90 self-center font-mono text-[var(--accent)] lg:rotate-0">
                →
              </span>
            )}
            <div className="h-full min-w-0 flex-1 rounded-xl border border-line bg-void-2/70 p-3 [&_.kicker]:tracking-[0.12em]">
              <p className="kicker" style={{ color: "var(--accent)" }}>
                {stage.label}
              </p>
              <ul className="mt-2 space-y-1 text-sm">
                {stage.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
      <figcaption className="mt-5 text-sm text-mute">{diagram.caption}</figcaption>
    </figure>
  );
}
