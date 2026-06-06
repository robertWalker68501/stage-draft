import { auth } from "@clerk/nextjs/server";
import { CreateProjectForm } from "./create-project-form";

export default async function NewProjectPage() {
  await auth.protect();

  return (
    <div className="space-y-8">
      <section>
        <p className="text-sm font-medium uppercase tracking-[0.16em] text-[#2d5c88]">
          New project
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">
          Create a production project
        </h1>
        <p className="mt-2 max-w-2xl text-[#625c52]">
          Start with the project shell. Stage plots, input lists, and riders
          will attach to this project in later phases.
        </p>
      </section>

      <section className="max-w-2xl rounded-lg border border-[#ded5c5] bg-[#fffdf8] p-6 shadow-sm">
        <CreateProjectForm />
      </section>
    </div>
  );
}
