import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectStatus } from "@/app/generated/prisma/client";
import { getCurrentWorkspace } from "@/app/lib/auth/current-user";
import { prisma } from "@/app/lib/db/prisma";
import { archiveProject } from "@/app/projects/actions";

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en", {
    month: "long",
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

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const { user, role } = await getCurrentWorkspace();

  const project = await prisma.project.findFirst({
    where: {
      id: projectId,
      workspace: {
        members: {
          some: { userId: user.id },
        },
      },
    },
    include: {
      creator: {
        select: { name: true, email: true },
      },
      workspace: {
        select: { name: true },
      },
    },
  });

  if (!project) {
    notFound();
  }

  const canArchive = role === "OWNER" || role === "ADMIN";

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link
            href="/projects"
            className="text-sm font-medium text-[#2d5c88] transition hover:text-[#183f62]"
          >
            Back to projects
          </Link>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-semibold tracking-tight">
              {project.name}
            </h1>
            <span
              className={`rounded-full border px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.1em] ${statusClass(project.status)}`}
            >
              {project.status.toLowerCase()}
            </span>
          </div>
          <p className="mt-3 max-w-2xl text-[#625c52]">
            {project.description ?? "No project description has been added."}
          </p>
        </div>

        {canArchive && project.status !== ProjectStatus.ARCHIVED ? (
          <form action={archiveProject}>
            <input type="hidden" name="projectId" value={project.id} />
            <button
              type="submit"
              className="rounded-md border border-[#c6bba7] px-4 py-2 text-sm font-semibold text-[#5f594f] transition hover:bg-white"
            >
              Archive
            </button>
          </form>
        ) : null}
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-[#ded5c5] bg-[#fffdf8] p-5 shadow-sm">
          <p className="text-sm text-[#756d61]">Workspace</p>
          <p className="mt-3 text-xl font-semibold">{project.workspace.name}</p>
        </div>
        <div className="rounded-lg border border-[#ded5c5] bg-[#fffdf8] p-5 shadow-sm">
          <p className="text-sm text-[#756d61]">Created by</p>
          <p className="mt-3 text-xl font-semibold">
            {project.creator.name ?? project.creator.email}
          </p>
        </div>
        <div className="rounded-lg border border-[#ded5c5] bg-[#fffdf8] p-5 shadow-sm">
          <p className="text-sm text-[#756d61]">Last updated</p>
          <p className="mt-3 text-xl font-semibold">
            {formatDate(project.updatedAt)}
          </p>
        </div>
      </section>

      <section className="rounded-lg border border-[#ded5c5] bg-[#fffdf8] p-6 shadow-sm">
        <h2 className="text-xl font-semibold">Project documents</h2>
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          {[
            ["Stage plot", "Phase 3", "Editor intentionally not built yet."],
            ["Input list", "Phase 4", "Channel tables arrive after the editor."],
            ["Technical rider", "Phase 5", "Rider sections arrive later."],
          ].map(([title, phase, copy]) => (
            <div
              key={title}
              className="rounded-md border border-[#eee7dc] bg-white p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-semibold">{title}</h3>
                <span className="rounded-full border border-[#b9cce0] bg-[#eef6ff] px-2 py-1 text-xs font-semibold text-[#2d5c88]">
                  {phase}
                </span>
              </div>
              <p className="mt-3 text-sm leading-6 text-[#625c52]">{copy}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
