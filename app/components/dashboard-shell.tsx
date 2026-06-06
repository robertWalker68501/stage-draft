import Link from "next/link";
import { UserButton } from "@clerk/nextjs";

const navigation = [
  { href: "/dashboard", label: "Overview" },
  { href: "/projects", label: "Projects" },
  { href: "/settings", label: "Settings" },
  { href: "/billing", label: "Billing" },
];

export function DashboardShell({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen bg-[#f7f4ee] text-[#191816]">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-[#ded5c5] bg-[#fffdf8] px-5 py-6 md:block">
        <Link href="/dashboard" className="text-xl font-semibold">
          StageDraft
        </Link>
        <nav className="mt-10 grid gap-1">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-2 text-sm font-medium text-[#5f594f] transition hover:bg-[#f1eadf] hover:text-[#191816]"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>

      <div className="md:pl-64">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-[#ded5c5] bg-[#fffdf8]/95 px-5 backdrop-blur">
          <Link href="/dashboard" className="font-semibold md:hidden">
            StageDraft
          </Link>
          <div className="hidden text-sm text-[#6d665b] md:block">
            Production workspace
          </div>
          <UserButton />
        </header>
        <main className="mx-auto w-full max-w-6xl px-5 py-8">{children}</main>
      </div>
    </div>
  );
}
