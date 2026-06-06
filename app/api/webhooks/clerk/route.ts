import type { UserJSON } from "@clerk/nextjs/server";
import { verifyWebhook } from "@clerk/nextjs/webhooks";
import type { NextRequest } from "next/server";
import { prisma } from "@/app/lib/db/prisma";

export const runtime = "nodejs";

function getPrimaryEmail(user: UserJSON) {
  const primaryEmail = user.email_addresses.find(
    (email) => email.id === user.primary_email_address_id,
  );

  return primaryEmail?.email_address ?? user.email_addresses[0]?.email_address;
}

function getDisplayName(user: UserJSON) {
  return (
    [user.first_name, user.last_name].filter(Boolean).join(" ") ||
    user.username ||
    null
  );
}

export async function POST(req: NextRequest) {
  const signingSecret = process.env.CLERK_WEBHOOK_SECRET;

  if (!signingSecret) {
    return Response.json(
      { error: "Missing CLERK_WEBHOOK_SECRET" },
      { status: 500 },
    );
  }

  let event;

  try {
    event = await verifyWebhook(req, { signingSecret });
  } catch {
    return Response.json({ error: "Invalid webhook signature" }, { status: 400 });
  }

  if (event.type === "user.created" || event.type === "user.updated") {
    const user = event.data;
    const email = getPrimaryEmail(user);

    if (!email) {
      return Response.json(
        { error: "Clerk user does not have an email address" },
        { status: 422 },
      );
    }

    await prisma.user.upsert({
      where: { clerkId: user.id },
      create: {
        clerkId: user.id,
        email,
        name: getDisplayName(user),
        imageUrl: user.image_url,
      },
      update: {
        email,
        name: getDisplayName(user),
        imageUrl: user.image_url,
      },
    });
  }

  if (event.type === "user.deleted") {
    const clerkId = event.data.id;

    if (clerkId) {
      await prisma.user.deleteMany({
        where: { clerkId },
      });
    }
  }

  return Response.json({ received: true });
}
