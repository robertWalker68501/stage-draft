import Link from "next/link";
import { auth } from "@clerk/nextjs/server";

export default async function BillingPage() {
  await auth.protect();

  return (
    <main className="min-h-screen bg-[#f7f4ee] px-6 py-10 text-[#191816]">
      <div className="mx-auto max-w-3xl rounded-lg border border-[#ded5c5] bg-[#fffdf8] p-8 shadow-sm">
        <Link href="/dashboard" className="text-sm font-medium text-[#876d3f]">
          Back to dashboard
        </Link>
        <h1 className="mt-6 text-3xl font-semibold">Billing</h1>
        <p className="mt-3 text-[#625c52]">
          Subscription plans and Stripe billing are reserved for a later phase.
        </p>
      </div>
    </main>
  );
}
