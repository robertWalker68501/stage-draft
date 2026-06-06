import { auth, currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/app/lib/db/prisma";

function getPrimaryEmail(user: NonNullable<Awaited<ReturnType<typeof currentUser>>>) {
  return (
    user.primaryEmailAddress?.emailAddress ??
    user.emailAddresses[0]?.emailAddress ??
    null
  );
}

function getDisplayName(user: NonNullable<Awaited<ReturnType<typeof currentUser>>>) {
  return (
    [user.firstName, user.lastName].filter(Boolean).join(" ") ||
    user.username ||
    null
  );
}

function makeWorkspaceName(name: string | null, email: string) {
  if (name) {
    return `${name}'s Workspace`;
  }

  return `${email.split("@")[0]}'s Workspace`;
}

export async function getCurrentAppUser() {
  const { userId } = await auth.protect();
  const clerkUser = await currentUser();

  if (!clerkUser) {
    throw new Error("Authenticated Clerk user could not be loaded.");
  }

  const email = getPrimaryEmail(clerkUser);

  if (!email) {
    throw new Error("Your account needs an email address before continuing.");
  }

  return prisma.user.upsert({
    where: { clerkId: userId },
    create: {
      clerkId: userId,
      email,
      name: getDisplayName(clerkUser),
      imageUrl: clerkUser.imageUrl,
    },
    update: {
      email,
      name: getDisplayName(clerkUser),
      imageUrl: clerkUser.imageUrl,
    },
  });
}

export async function getCurrentWorkspace() {
  const appUser = await getCurrentAppUser();

  const existingMembership = await prisma.workspaceMember.findFirst({
    where: { userId: appUser.id },
    include: { workspace: true },
    orderBy: { createdAt: "asc" },
  });

  if (existingMembership) {
    return {
      user: appUser,
      workspace: existingMembership.workspace,
      role: existingMembership.role,
    };
  }

  const workspace = await prisma.workspace.create({
    data: {
      name: makeWorkspaceName(appUser.name, appUser.email),
      slug: `workspace-${appUser.id}`,
      members: {
        create: {
          userId: appUser.id,
          role: "OWNER",
        },
      },
    },
  });

  return {
    user: appUser,
    workspace,
    role: "OWNER" as const,
  };
}
