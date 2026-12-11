import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { NotFoundFace } from "@/components/hardware/NotFoundFace";

export const metadata = { title: "404: Signal lost" };

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto grid min-h-[calc(100dvh-3.5rem)] max-w-[1600px] grid-cols-12 items-center gap-x-4 gap-y-10 bg-grid px-4 py-16 sm:px-6 lg:px-10">
        <div className="col-span-12 lg:col-span-7">
          <p className="label-mono text-signal">Error 404 · no route matched</p>
          <h1 className="display-xl mt-4 text-[clamp(6rem,22vw,20rem)]">
            4<span className="text-cobalt">0</span>4
          </h1>
          <p className="mt-6 max-w-lg text-xl font-medium leading-snug">
            Cyber Buddy looked everywhere. This page isn&apos;t wired up, or it moved.
          </p>
          <pre className="mt-6 max-w-lg overflow-x-auto border border-ink bg-ink p-4 font-mono text-xs leading-relaxed text-paper">
{`> GET ${"<this url>"}
  ✗ route not found
> suggest: /  /#projects  /#contact`}
          </pre>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/" className="label-mono border border-cobalt bg-cobalt px-5 py-3.5 text-paper hover:bg-ink">
              ← Back to home
            </Link>
            <Link href="/#projects" className="label-mono border border-ink px-5 py-3.5 hover:bg-ink hover:text-paper">
              Browse the lab index
            </Link>
          </div>
        </div>
        <div className="col-span-12 lg:col-span-5">
          <div className="border border-ink bg-blueprint p-6 shadow-hard">
            <div className="border border-paper/50 bg-black p-2">
              <NotFoundFace />
            </div>
            <p className="label-mono mt-3 text-paper/80">Expression: Confused</p>
          </div>
        </div>
      </main>
    </>
  );
}
