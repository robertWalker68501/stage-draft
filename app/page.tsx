import Link from "next/link";
import { auth } from "@clerk/nextjs/server";

export default async function Home() {
  const { userId } = await auth();

  return (
    <main className="min-h-screen bg-[#f7f4ee] text-[#191816]">
      <nav className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
        <Link href="/" className="text-lg font-semibold">
          StageDraft
        </Link>
        <div className="flex items-center gap-3 text-sm font-medium">
          {userId ? (
            <Link
              href="/dashboard"
              className="rounded-md bg-[#191816] px-4 py-2 text-white transition hover:bg-[#35322d]"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/sign-in"
                className="rounded-md px-3 py-2 text-[#4b4740] transition hover:text-[#191816]"
              >
                Sign in
              </Link>
              <Link
                href="/sign-up"
                className="rounded-md bg-[#191816] px-4 py-2 text-white transition hover:bg-[#35322d]"
              >
                Start free
              </Link>
            </>
          )}
        </div>
      </nav>

      <section className="mx-auto grid min-h-[calc(100vh-76px)] w-full max-w-6xl items-center gap-10 px-6 pb-16 pt-8 md:grid-cols-[1fr_0.85fr]">
        <div className="max-w-2xl">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-[#876d3f]">
            Production documents for live teams
          </p>
          <h1 className="text-5xl font-semibold leading-tight md:text-7xl">
            Build the packet before load-in gets weird.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-[#5f594f]">
            StageDraft is the foundation for stage plots, technical riders,
            input lists, monitor notes, and shareable production packets.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            {userId ? (
              <Link
                href="/dashboard"
                className="rounded-md bg-[#191816] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#35322d]"
              >
                Open dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/sign-up"
                  className="rounded-md bg-[#191816] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#35322d]"
                >
                  Create account
                </Link>
                <Link
                  href="/sign-in"
                  className="rounded-md border border-[#c6bba7] px-5 py-3 text-sm font-semibold text-[#191816] transition hover:bg-white"
                >
                  Sign in
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="grid gap-3 rounded-lg border border-[#d9cfbb] bg-white p-4 shadow-sm">
          {[
            ["Stage plots", "Place instruments, monitors, power, and risers."],
            ["Technical riders", "Keep production requirements in one packet."],
            ["Input lists", "Prepare channel details for the audio team."],
            ["Share links", "Send view-only documents to venues and crew."],
          ].map(([title, description]) => (
            <div
              key={title}
              className="rounded-md border border-[#eee7dc] bg-[#fbfaf7] p-4"
            >
              <h2 className="font-semibold">{title}</h2>
              <p className="mt-1 text-sm leading-6 text-[#625c52]">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
