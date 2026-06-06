import Link from "next/link";
import { ProjectStatus } from "@/app/generated/prisma/client";
import { getCurrentWorkspace } from "@/app/lib/auth/current-user";
import { prisma } from "@/app/lib/db/prisma";

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
  }).format(date);
}

export default async function DashboardPage() {
  const { user, workspace } = await getCurrentWorkspace();

  const [projects, totalCount, activeCount, archivedCount] = await Promise.all([
    prisma.project.findMany({
      where: {
        workspaceId: workspace.id,
        workspace: {
          members: {
            some: { userId: user.id },
          },
        },
      },
      orderBy: { updatedAt: "desc" },
      take: 4,
    }),
    prisma.project.count({
      where: {
        workspaceId: workspace.id,
        workspace: {
          members: {
            some: { userId: user.id },
          },
        },
      },
    }),
    prisma.project.count({
      where: {
        workspaceId: workspace.id,
        status: ProjectStatus.ACTIVE,
        workspace: {
          members: {
            some: { userId: user.id },
          },
        },
      },
    }),
    prisma.project.count({
      where: {
        workspaceId: workspace.id,
        status: ProjectStatus.ARCHIVED,
        workspace: {
          members: {
            some: { userId: user.id },
          },
        },
      },
    }),
  ]);

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.16em] text-[#2d5c88]">
            Dashboard
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight">
            {workspace.name}
          </h1>
          <p className="mt-2 max-w-2xl text-[#625c52]">
            Project management is ready. Create production shells now; stage
            editing stays reserved for Phase 3.
          </p>
        </div>
        <Link
          href="/projects/new"
          className="rounded-md bg-[#191816] px-5 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-[#35322d]"
        >
          New project
        </Link>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          ["Total projects", totalCount.toString(), "Workspace library"],
          ["Active", activeCount.toString(), "In production"],
          ["Archived", archivedCount.toString(), "Stored history"],
        ].map(([label, value, detail]) => (
          <div
            key={label}
            className="rounded-lg border border-[#ded5c5] bg-[#fffdf8] p-5 shadow-sm"
          >
            <p className="text-sm text-[#756d61]">{label}</p>
            <p className="mt-3 text-2xl font-semibold">{value}</p>
            <p className="mt-2 text-xs font-medium uppercase tracking-[0.14em] text-[#2d5c88]">
              {detail}
            </p>
          </div>
        ))}
      </section>

      <section className="rounded-lg border border-[#ded5c5] bg-[#fffdf8] p-6 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold">Recent projects</h2>
          <Link
            href="/projects"
            className="text-sm font-semibold text-[#2d5c88] transition hover:text-[#183f62]"
          >
            View all
          </Link>
        </div>

        {projects.length ? (
          <div className="mt-5 divide-y divide-[#eee7dc]">
            {projects.map((project) => (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                className="grid gap-2 py-4 transition hover:bg-white sm:grid-cols-[1fr_auto] sm:items-center"
              >
                <div>
                  <h3 className="font-semibold">{project.name}</h3>
                  <p className="mt-1 text-sm text-[#625c52]">
                    {project.description ?? "No description yet."}
                  </p>
                </div>
                <div className="text-sm font-medium text-[#756d61]">
                  Updated {formatDate(project.updatedAt)}
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-5 rounded-md border border-dashed border-[#cbbfae] bg-white p-6">
            <h3 className="font-semibold">No projects yet</h3>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[#625c52]">
              Create the first project to start organizing stage plots, input
              lists, and rider documents when those phases arrive.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
