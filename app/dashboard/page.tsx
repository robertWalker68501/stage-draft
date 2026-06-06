import { auth, currentUser } from "@clerk/nextjs/server";

export default async function DashboardPage() {
  await auth.protect();
  const user = await currentUser();
  const firstName = user?.firstName ?? "there";

  return (
    <div className="space-y-8">
      <section>
        <p className="text-sm font-medium uppercase tracking-[0.16em] text-[#876d3f]">
          Dashboard
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">
          Welcome, {firstName}
        </h1>
        <p className="mt-2 max-w-2xl text-[#625c52]">
          Your StageDraft foundation is ready for authenticated production
          workspaces. Project creation and stage editing arrive in later phases.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          ["Projects", "Not started", "Phase 2"],
          ["Stage editor", "Not built", "Phase 3"],
          ["User sync", "Webhook ready", "Phase 1"],
        ].map(([label, value, phase]) => (
          <div
            key={label}
            className="rounded-lg border border-[#ded5c5] bg-[#fffdf8] p-5 shadow-sm"
          >
            <p className="text-sm text-[#756d61]">{label}</p>
            <p className="mt-3 text-2xl font-semibold">{value}</p>
            <p className="mt-2 text-xs font-medium uppercase tracking-[0.14em] text-[#9b7b43]">
              {phase}
            </p>
          </div>
        ))}
      </section>

      <section className="rounded-lg border border-dashed border-[#cbbfae] bg-[#fffdf8] p-8">
        <h2 className="text-xl font-semibold">Foundation scope</h2>
        <div className="mt-5 grid gap-3 text-sm text-[#5f594f] md:grid-cols-2">
          <p>Clerk session handling and protected dashboard access.</p>
          <p>Prisma schema and client setup for app user records.</p>
          <p>Clerk webhook endpoint for user create, update, and delete sync.</p>
          <p>Dashboard shell prepared for future project workflows.</p>
        </div>
      </section>
    </div>
  );
}
