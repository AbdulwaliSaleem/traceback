import Link from "next/link";

const steps = [
  { n: "01", title: "Paste two solutions", text: "Your optimized C++ code and a slow brute force you trust." },
  { n: "02", title: "Generate tests", text: "Seeded random inputs, so every failure can be reproduced." },
  { n: "03", title: "Find the break", text: "Both programs run on the same input until their outputs differ." },
  { n: "04", title: "Shrink it", text: "The failing input is reduced to the smallest case that still breaks." },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="mx-auto flex max-w-4xl flex-col gap-12 px-6 py-20">
        <div className="flex flex-col gap-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/traceback-logo.svg" alt="traceback" className="h-10 w-auto self-start" />
          <h1 className="text-4xl font-bold leading-tight sm:text-5xl">
            Don&apos;t just get Wrong Answer.
            <br />
            <span className="text-zinc-400">Get the input that breaks it.</span>
          </h1>
          <p className="max-w-2xl text-zinc-400">
            A debugging laboratory for competitive programmers. TRACEBACK runs your optimized C++
            solution against a brute force, finds the first input where they disagree, and
            shrinks it to a tiny counterexample.
          </p>
          <div>
            <Link
              href="/workspace"
              className="inline-block rounded-md bg-emerald-500 px-5 py-2.5 font-semibold text-zinc-950 hover:bg-emerald-400"
            >
              Open workspace →
            </Link>
          </div>
        </div>

        <ol className="grid gap-4 sm:grid-cols-2">
          {steps.map((s) => (
            <li key={s.n} className="rounded-lg border border-zinc-800 bg-zinc-900 p-5">
              <span className="font-mono text-xs text-emerald-400">{s.n}</span>
              <h2 className="mt-1 font-semibold">{s.title}</h2>
              <p className="mt-1 text-sm text-zinc-400">{s.text}</p>
            </li>
          ))}
        </ol>

        <section className="rounded-lg border border-zinc-800 p-5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Recent projects
          </h2>
          <p className="mt-2 text-sm text-zinc-600">
            Saved projects will appear here once local storage is added.
          </p>
        </section>
      </div>
    </main>
  );
}
