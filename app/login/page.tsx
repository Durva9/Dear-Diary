
import { login } from "./actions";

type LoginPageProps = {
  searchParams: Promise<{
    error?: string;
    message?: string;
  }>;
};

export default async function LoginPage({
  searchParams,
}: LoginPageProps) {
  const params = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8F1DF] px-5 py-12 text-[#405447]">
      <div className="w-full max-w-md">

        <a href="/" className="block text-center font-serif text-3xl font-bold">
          dear diary<span className="text-[#C58F91]">.</span>
        </a>

        <div className="mt-10 rounded-[32px] bg-white/70 p-8 shadow-xl shadow-[#756B59]/10 sm:p-10">

          <div className="text-center">
            <p className="text-3xl">🌷</p>

            <p className="mt-5 text-xs uppercase tracking-[0.3em] text-[#A47C78]">
              Welcome back
            </p>

            <h1 className="mt-3 font-serif text-4xl">
              Your little world awaits.
            </h1>

            <p className="mt-4 text-sm leading-7 text-[#7D7568]">
              Come back to your dreams, memories, goals and
              everything you've been building for yourself.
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

          <form action={login} className="mt-9 space-y-5">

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
                Password
              </label>

              <input
                id="password"
                name="password"
                type="password"
                placeholder="Enter your password"
                required
                className="w-full rounded-2xl border border-[#E5DCCF] bg-[#FCFAF5] px-5 py-4 text-sm outline-none transition focus:border-[#B78385]"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-full bg-[#405447] px-6 py-4 text-sm text-white shadow-lg shadow-[#405447]/10 transition hover:bg-[#526B59]"
            >
              Log in ♡
            </button>

          </form>

          <p className="mt-7 text-center text-sm text-[#7D7568]">
            Don't have an account?{" "}
            <a
              href="/signup"
              className="font-semibold text-[#A47C78] hover:underline"
            >
              Sign up
            </a>
          </p>

        </div>

        <p className="mt-7 text-center font-serif text-sm italic text-[#A47C78]">
          It's lovely to have you here again. ♡
        </p>

        <a
          href="/"
          className="mt-5 block text-center text-xs text-[#8B7B6B] hover:underline"
        >
          ← Back to home
        </a>

      </div>
    </main>
  );
}
