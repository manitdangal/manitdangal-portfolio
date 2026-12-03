import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Lost in space",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div
      data-fixed-station="contact"
      className="relative isolate flex min-h-svh items-center justify-center overflow-hidden px-5 pt-16 text-center"
    >
      <div
        className="stars scene-fallback absolute inset-0 -z-20"
        aria-hidden="true"
      />
      <div
        className="nebula scene-fallback absolute inset-0 -z-10"
        aria-hidden="true"
      />
      <div>
        <p className="kicker">Error 404 · signal lost</p>
        <h1 className="spectrum-text mt-6 font-display text-[clamp(6rem,26vw,16rem)] font-bold leading-none tracking-tighter">
          404
        </h1>
        <p className="mx-auto mt-6 max-w-md text-lg text-ink/80">
          This page drifted to the dark side of the moon. The light you&apos;re
          looking for is back this way.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-primary">
            Back to the homepage
          </Link>
          <Link href="/projects" className="btn">
            Browse all projects
          </Link>
        </div>
      </div>
    </div>
  );
}
