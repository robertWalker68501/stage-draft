import Link from "next/link";
import { ProjectStatus } from "@/app/generated/prisma/client";
import { getCurrentWorkspace } from "@/app/lib/auth/current-user";
import { prisma } from "@/app/lib/db/prisma";

const statusOptions = ["ALL", "DRAFT", "ACTIVE", "ARCHIVED"] as const;

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function statusClass(status: ProjectStatus) {
  if (status === ProjectStatus.ACTIVE) {
    return "border-[#9dc3aa] bg-[#effaf1] text-[#285b37]";
  }

  if (status === ProjectStatus.ARCHIVED) {
    return "border-[#d5c2b7] bg-[#f6eee8] text-[#6d4737]";
  }

  return "border-[#b9cce0] bg-[#eef6ff] text-[#2d5c88]";
}

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const { user, workspace } = await getCurrentWorkspace();
  const params = await searchParams;
  const query = params.q?.trim() ?? "";
  const selectedStatus = statusOptions.includes(
    params.status as (typeof statusOptions)[number],
  )
    ? params.status
    : "ALL";

  const projects = await prisma.project.findMany({
    where: {
      workspaceId: workspace.id,
      workspace: {
        members: {
          some: { userId: user.id },
        },
      },
      ...(selectedStatus !== "ALL"
        ? { status: selectedStatus as ProjectStatus }
        : {}),
      ...(query
        ? {
            OR: [
              { name: { contains: query, mode: "insensitive" } },
              { description: { contains: query, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.16em] text-[#2d5c88]">
            Projects
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight">
            {workspace.name}
          </h1>
          <p className="mt-2 text-[#625c52]">
            Manage the production shells that will hold stage plots, riders,
            and input lists.
          </p>
        </div>
        <Link
          href="/projects/new"
          className="rounded-md bg-[#191816] px-5 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-[#35322d]"
        >
          New project
        </Link>
      </section>

      <form className="grid gap-3 rounded-lg border border-[#ded5c5] bg-[#fffdf8] p-4 shadow-sm md:grid-cols-[1fr_180px_auto]">
        <label className="sr-only" htmlFor="q">
          Search projects
        </label>
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={query}
          placeholder="Search by name or description"
          className="rounded-md border border-[#cfc4b1] bg-white px-3 py-2 text-sm outline-none transition focus:border-[#2d5c88] focus:ring-2 focus:ring-[#2d5c88]/20"
        />
        <label className="sr-only" htmlFor="status">
          Filter by status
        </label>
        <select
          id="status"
          name="status"
          defaultValue={selectedStatus}
          className="rounded-md border border-[#cfc4b1] bg-white px-3 py-2 text-sm outline-none transition focus:border-[#2d5c88] focus:ring-2 focus:ring-[#2d5c88]/20"
        >
          {statusOptions.map((status) => (
            <option key={status} value={status}>
              {status === "ALL" ? "All statuses" : status.toLowerCase()}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-md border border-[#2d5c88] px-4 py-2 text-sm font-semibold text-[#2d5c88] transition hover:bg-[#eef6ff]"
        >
          Apply
        </button>
      </form>

      {projects.length ? (
        <section className="grid gap-4 md:grid-cols-2">
          {projects.map((project) => (
            <Link
              key={project.id}
              href={`/projects/${project.id}`}
              className="rounded-lg border border-[#ded5c5] bg-[#fffdf8] p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#b8a98f] hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-4">
                <h2 className="text-lg font-semibold">{project.name}</h2>
                <span
                  className={`rounded-full border px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.1em] ${statusClass(project.status)}`}
                >
                  {project.status.toLowerCase()}
                </span>
              </div>
              <p className="mt-3 min-h-12 text-sm leading-6 text-[#625c52]">
                {project.description ?? "No description yet."}
              </p>
              <p className="mt-5 text-xs font-medium uppercase tracking-[0.12em] text-[#756d61]">
                Updated {formatDate(project.updatedAt)}
              </p>
            </Link>
          ))}
        </section>
      ) : (
        <section className="rounded-lg border border-dashed border-[#cbbfae] bg-[#fffdf8] p-8 text-center">
          <h2 className="text-xl font-semibold">No projects found</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#625c52]">
            Create the first project for this workspace or adjust the current
            filters.
          </p>
          <Link
            href="/projects/new"
            className="mt-5 inline-flex rounded-md bg-[#191816] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#35322d]"
          >
            Create project
          </Link>
        </section>
      )}
    </div>
  );
}
