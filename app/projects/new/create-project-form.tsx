"use client";

import Link from "next/link";
import { useActionState } from "react";
import { createProject } from "@/app/projects/actions";
import type { ProjectFormState } from "@/app/projects/actions";

const initialState: ProjectFormState = {};

export function CreateProjectForm() {
  const [state, formAction, pending] = useActionState(
    createProject,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-6">
      {state.error ? (
        <div
          role="alert"
          className="rounded-md border border-[#d59c8c] bg-[#fff4f0] px-4 py-3 text-sm text-[#7c2f21]"
        >
          {state.error}
        </div>
      ) : null}

      <div className="space-y-2">
        <label htmlFor="name" className="text-sm font-semibold">
          Project name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          maxLength={120}
          className="w-full rounded-md border border-[#cfc4b1] bg-white px-3 py-2 text-sm outline-none transition focus:border-[#2d5c88] focus:ring-2 focus:ring-[#2d5c88]/20"
          placeholder="Summer tour production packet"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="description" className="text-sm font-semibold">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          rows={5}
          maxLength={500}
          className="w-full resize-none rounded-md border border-[#cfc4b1] bg-white px-3 py-2 text-sm outline-none transition focus:border-[#2d5c88] focus:ring-2 focus:ring-[#2d5c88]/20"
          placeholder="Venue run, artist notes, or internal context."
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-[#191816] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#35322d] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Creating..." : "Create project"}
        </button>
        <Link
          href="/projects"
          className="rounded-md border border-[#c6bba7] px-5 py-2.5 text-center text-sm font-semibold text-[#191816] transition hover:bg-white"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
