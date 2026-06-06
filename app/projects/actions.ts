"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ProjectStatus } from "@/app/generated/prisma/client";
import { getCurrentWorkspace } from "@/app/lib/auth/current-user";
import { prisma } from "@/app/lib/db/prisma";
import { projectSchema } from "@/app/lib/validations/project";

export type ProjectFormState = {
  error?: string;
};

const projectCreatorRoles = new Set(["OWNER", "ADMIN", "EDITOR"]);
const projectManagerRoles = new Set(["OWNER", "ADMIN"]);

export async function createProject(
  _state: ProjectFormState,
  formData: FormData,
): Promise<ProjectFormState> {
  const parsed = projectSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Project could not be saved.",
    };
  }

  const { user, workspace, role } = await getCurrentWorkspace();

  if (!projectCreatorRoles.has(role)) {
    return { error: "You do not have permission to create projects." };
  }

  const project = await prisma.project.create({
    data: {
      name: parsed.data.name,
      description: parsed.data.description,
      workspaceId: workspace.id,
      creatorId: user.id,
    },
    select: { id: true },
  });

  revalidatePath("/dashboard");
  revalidatePath("/projects");
  redirect(`/projects/${project.id}`);
}

export async function archiveProject(formData: FormData) {
  const projectId = String(formData.get("projectId") ?? "");
  const { user, role } = await getCurrentWorkspace();

  if (!projectManagerRoles.has(role)) {
    throw new Error("You do not have permission to archive projects.");
  }

  await prisma.project.updateMany({
    where: {
      id: projectId,
      workspace: {
        members: {
          some: { userId: user.id },
        },
      },
    },
    data: { status: ProjectStatus.ARCHIVED },
  });

  revalidatePath("/dashboard");
  revalidatePath("/projects");
  revalidatePath(`/projects/${projectId}`);
}
