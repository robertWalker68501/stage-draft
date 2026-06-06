import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f4ee] px-6 py-12">
      <SignIn
        appearance={{
          elements: {
            cardBox: "shadow-sm",
          },
        }}
      />
    </main>
  );
}
