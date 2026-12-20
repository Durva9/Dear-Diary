
import { signup } from "./actions";

export const instant = false;

type SignupPageProps = {
  searchParams: Promise<{
    error?: string;
    message?: string;
  }>;
};

export default async function SignupPage({
  searchParams,
}: SignupPageProps) {
  const params = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8F1DF] px-5 py-12 text-[#405447]">
      <div className="w-full max-w-md">

        <a href="/" className="block text-center font-serif text-3xl font-bold">
          dear diary<span className="text-[#C58F91]">.</span>
        </a>

        <div className="mt-10 rounded-[32px] bg-white/70 p-8 shadow-xl shadow-[#756B59]/10 sm:p-10">

          <div className="text-center">
            <p className="text-3xl">🌸</p>

            <p className="mt-5 text-xs uppercase tracking-[0.3em] text-[#A47C78]">
              A new beginning
            </p>

            <h1 className="mt-3 font-serif text-4xl">
              Create your little world.
            </h1>

            <p className="mt-4 text-sm leading-7 text-[#7D7568]">
              A space for your dreams, memories, goals and
              all the little things that make life yours.
            </p>
          </div>

          {params.error && (
            <div className="mt-6 rounded-2xl bg-[#F7E4E2] px-4 py-3 text-sm text-[#9B5555]">
              {params.error}
            </div>
          )}

          {params.message && (
            <div className="mt-6 rounded-2xl bg-[#E5EDDF] px-4 py-3 text-sm text-[#405447]">
              {params.message}
            </div>
          )}

          <form action={signup} className="mt-9 space-y-5">

            <div>
              <label htmlFor="name" className="mb-2 block text-sm">
                Your name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                placeholder="What should we call you?"
                required
                className="w-full rounded-2xl border border-[#E5DCCF] bg-[#FCFAF5] px-5 py-4 text-sm outline-none transition focus:border-[#B78385]"
              />
            </div>

            <div>
              <label htmlFor="email" className="mb-2 block text-sm">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                required
                className="w-full rounded-2xl border border-[#E5DCCF] bg-[#FCFAF5] px-5 py-4 text-sm outline-none transition focus:border-[#B78385]"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-sm">
                Create password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                placeholder="Create a password"
                minLength={8}
                required
                className="w-full rounded-2xl border border-[#E5DCCF] bg-[#FCFAF5] px-5 py-4 text-sm outline-none transition focus:border-[#B78385]"
              />
            </div>

            <div>
              <label htmlFor="confirmPassword" className="mb-2 block text-sm">
                Confirm password
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                placeholder="Enter your password again"
                minLength={8}
                required
                className="w-full rounded-2xl border border-[#E5DCCF] bg-[#FCFAF5] px-5 py-4 text-sm outline-none transition focus:border-[#B78385]"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-full bg-[#405447] px-6 py-4 text-sm text-white shadow-lg shadow-[#405447]/10 transition hover:bg-[#526B59]"
            >
              Create my account ♡
            </button>

          </form>

          <p className="mt-7 text-center text-sm text-[#7D7568]">
            Already have an account?{" "}
            <a href="/login" className="font-semibold text-[#A47C78] hover:underline">
              Log in
            </a>
          </p>

        </div>

        <p className="mt-7 text-center font-serif text-sm italic text-[#A47C78]">
          Every beautiful journey begins somewhere. ♡
        </p>

        <a href="/" className="mt-5 block text-center text-xs text-[#8B7B6B] hover:underline">
          ← Back to home
        </a>

      </div>
    </main>
  );
}
