
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { updateProfile, logout } from "./actions";

type SettingsPageProps = {
  searchParams: Promise<{
    error?: string;
    success?: string;
  }>;
};

export default async function SettingsPage({
  searchParams,
}: SettingsPageProps) {
  await connection();

  const params = await searchParams;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const name = user.user_metadata?.full_name || "";

  return (
    <main className="min-h-screen bg-[#F8F1DF] px-5 py-10 text-[#806E63] sm:px-10">
      <div className="mx-auto max-w-3xl">

        <Link href="/dashboard" className="text-sm hover:underline">
          ← Back to Dashboard
        </Link>

        <div className="mb-10 mt-8">
          <p className="mb-2 text-sm tracking-widest">
            YOUR PERSONAL SPACE
          </p>

          <h1 className="text-4xl font-serif text-[#405447]">
            Settings
          </h1>

          <p className="mt-3 text-sm">
            Manage your account and personal details.
          </p>
        </div>

        {params.error && (
          <div className="mb-5 rounded-2xl bg-[#F7E4E2] p-4 text-sm text-[#9B5555]">
            {params.error}
          </div>
        )}

        {params.success && (
          <div className="mb-5 rounded-2xl bg-[#E5EDDF] p-4 text-sm text-[#405447]">
            {params.success}
          </div>
        )}

        <section className="mb-7 rounded-3xl border border-[#E8DDCE] bg-white/70 p-6 shadow-sm sm:p-8">
          <p className="text-xs tracking-widest text-[#A47C78]">
            PERSONAL INFORMATION
          </p>

          <h2 className="mb-6 mt-2 text-2xl font-serif text-[#405447]">
            Edit your profile
          </h2>

          <form action={updateProfile} className="space-y-5">
            <div>
              <label htmlFor="name" className="mb-2 block text-sm">
                Your name
              </label>

              <input
                id="name"
                name="name"
                type="text"
                defaultValue={name}
                placeholder="Enter your name"
                required
                className="w-full rounded-2xl border border-[#E5DCCF] bg-[#FCFAF5] px-5 py-4 text-sm text-[#405447] outline-none focus:border-[#B78385]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm">
                Email address
              </label>

              <div className="rounded-2xl border border-[#E5DCCF] bg-[#F8F1DF]/60 px-5 py-4 text-sm">
                {user.email}
              </div>

              <p className="mt-2 text-xs">
                Your registered email address.
              </p>
            </div>

            <button
              type="submit"
              className="rounded-full bg-[#405447] px-7 py-3 text-sm text-white transition hover:bg-[#526B59]"
            >
              Save changes ♡
            </button>
          </form>
        </section>

        <section className="rounded-3xl border border-[#E8DDCE] bg-white/70 p-6 shadow-sm sm:p-8">
          <p className="text-xs tracking-widest text-[#A47C78]">
            ACCOUNT
          </p>

          <h2 className="mb-3 mt-2 text-2xl font-serif text-[#405447]">
            Your account
          </h2>

          <p className="mb-6 text-sm">
            Sign out of your Dear Diary account on this device.
          </p>

          <form action={logout}>
            <button
              type="submit"
              className="rounded-full border border-[#C58F91] px-7 py-3 text-sm text-[#A45F62] transition hover:bg-[#F7E4E2]"
            >
              Log out
            </button>
          </form>
        </section>

        <p className="mt-8 text-center text-xs">
          Made with love, for your little world. ♡
        </p>

      </div>
    </main>
  );
}
