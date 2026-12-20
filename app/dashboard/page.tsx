
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { createClient } from "@/utils/supabase/server";

export const instant = false;

const navigation = [
  { label: "Home", href: "/dashboard", icon: "⌂" },
  { label: "Habit Tracker", href: "/habits", icon: "✿" },
  { label: "Daily To-Do List", href: "/todo", icon: "♡" },
  { label: "Planner", href: "/planner", icon: "▦" },
  { label: "Journal", href: "/journal", icon: "✎" },
  { label: "Memory Jar", href: "/memory-jar", icon: "▧" },
  { label: "Vision Board", href: "/vision-board", icon: "✧" },
  { label: "GRC + SOC Roadmap", href: "/roadmap", icon: "⌁" },
  { label: "Settings", href: "/settings", icon: "⚙" },
];

export default function DashboardPage() {
  return (
    <Suspense
      fallback={<div className="min-h-screen bg-[#F8F1DF]" />}
    >
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  await connection();

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    redirect("/login");
  }

  // Get today's date in Indian time.
  const now = new Date();

  const dateParts = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(now);

  const year = Number(dateParts.find((p) => p.type === "year")?.value);
  const month = Number(dateParts.find((p) => p.type === "month")?.value);
  const day = Number(dateParts.find((p) => p.type === "day")?.value);

  const today = new Date(Date.UTC(year, month - 1, day));

  // Birthday: 9 December.
  let birthdayYear = year;

  if (month === 12 && day > 9) {
    birthdayYear += 1;
  }

  const birthday = new Date(Date.UTC(birthdayYear, 11, 9));

  const daysUntilBirthday = Math.round(
    (birthday.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );

  const isBirthday = daysUntilBirthday === 0;

  const formattedDate = new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(now);

  return (
    <main className="min-h-screen bg-[#F8F1DF] text-[#405447]">

      {/* Hamburger navigation */}
      <details className="group">

        <summary
          aria-label="Open navigation menu"
          className="fixed left-5 top-5 z-[60] flex h-12 w-12 cursor-pointer list-none flex-col items-center justify-center gap-[5px] rounded-full border border-[#E6DCC9] bg-[#FBF7ED] shadow-sm transition hover:bg-[#EBCFD0] sm:left-8 sm:top-8 [&::-webkit-details-marker]:hidden"
        >
          <span className="h-[2px] w-5 rounded-full bg-[#405447]" />
          <span className="h-[2px] w-5 rounded-full bg-[#405447]" />
          <span className="h-[2px] w-5 rounded-full bg-[#405447]" />
        </summary>

        {/* Sliding menu */}
        <div className="fixed inset-y-0 left-0 z-50 w-[min(85vw,320px)] overflow-y-auto border-r border-[#E6DCC9] bg-[#FBF7ED] px-6 pb-8 pt-24 shadow-xl transition-transform duration-300 ease-in-out group-open:translate-x-0">

          <a
            href="/dashboard"
            className="font-serif text-3xl font-bold tracking-tight"
          >
            dear diary<span className="text-[#C58F91]">.</span>
          </a>

          <p className="mt-2 text-xs italic text-[#A47C78]">
            Your little corner of the world ♡
          </p>

          <div className="my-7 border-t border-[#E6DCC9]" />

          <p className="mb-4 text-[10px] uppercase tracking-[0.25em] text-[#A47C78]">
            Your little world
          </p>

          <nav className="flex flex-col gap-2">
            {navigation.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className={`flex items-center gap-4 rounded-2xl px-4 py-3 text-sm transition ${
                  item.label === "Home"
                    ? "bg-[#EBCFD0]/65 font-semibold text-[#405447]"
                    : "text-[#806E63] hover:bg-[#DCE6D5]/70"
                }`}
              >
                <span className="text-xl text-[#A47C78]">
                  {item.icon}
                </span>
                {item.label}
              </a>
            ))}
          </nav>

          <div className="mt-9 rounded-3xl bg-[#DCE6D5]/70 p-5">
            <p className="font-serif text-lg">
              A little reminder ♡
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#806E63]">
              You are allowed to grow at your own pace.
              This is your story.
            </p>
          </div>

          <p className="mt-8 text-center font-serif text-xs italic text-[#A47C78]">
            Made with love, for you.
          </p>
        </div>
      </details>

      {/* Dashboard content */}
      <div className="mx-auto max-w-[1450px] px-5 pb-10 pt-7 sm:px-8 sm:pt-9 lg:px-12">

        {/* Header */}
        <header className="flex flex-col justify-between gap-6 pl-14 sm:flex-row sm:items-center sm:pl-16">

          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-[#A47C78]">
              {formattedDate}
            </p>

            <h1 className="mt-3 font-serif text-3xl sm:text-4xl lg:text-5xl">
              Good morning, Durva!
            </h1>

            <p className="mt-3 text-sm text-[#806E63]">
              A fresh page, a new day, and little things to look forward to.
            </p>
          </div>

          {/* Birthday countdown */}
          <div className="flex min-w-[220px] items-center gap-4 rounded-[26px] bg-[#DAD4E9]/70 p-5 shadow-sm sm:min-w-[245px]">

            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white/70 font-serif text-3xl">
              ♡
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#806E8D]">
                {isBirthday ? "Today is your day!" : "Counting down to"}
              </p>

              <h2 className="mt-1 font-serif text-xl">
                {isBirthday
                  ? "Happy Birthday!"
                  : `${daysUntilBirthday} days to go!`}
              </h2>

              <p className="mt-1 text-xs text-[#806E63]">
                9 December · Your special day
              </p>
            </div>
          </div>

        </header>

        {/* Welcome section and daily affirmation */}
        <section className="mt-9 grid gap-5 lg:grid-cols-[1fr_1fr]">

          <div className="relative overflow-hidden rounded-[30px] bg-[#DCE6D5] p-8 sm:p-10">

            <div className="absolute -right-8 -top-10 h-40 w-40 rounded-full bg-white/30" />
            <div className="absolute -bottom-12 right-24 h-36 w-36 rounded-full bg-[#EBCFD0]/40" />

            <div className="relative z-10">
              <p className="text-xs uppercase tracking-[0.3em] text-[#68816D]">
                A little space for you
              </p>

              <h2 className="mt-5 max-w-md font-serif text-3xl leading-tight sm:text-4xl">
                Become the person you dream of being.
              </h2>

              <p className="mt-4 text-sm text-[#806E63]">
                One little step at a time. ♡
              </p>

              <div className="mt-7 inline-block rotate-[-3deg] rounded-xl bg-[#FBF7ED] px-5 py-3 shadow-sm">
                <p className="font-serif text-sm italic text-[#A47C78]">
                  This is your story.
                </p>
              </div>
            </div>

            <span className="absolute bottom-5 right-7 rotate-12 font-serif text-6xl text-white/70">
              ✿
            </span>
          </div>

          {/* Daily affirmation */}
          <div className="flex flex-col justify-between rounded-[30px] bg-[#EBCFD0]/65 p-8 sm:p-10">

            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-[#986F71]">
                A little reminder for today
              </p>

              <span className="mt-5 block font-serif text-5xl text-[#A47C78]">
                “
              </span>

              <p className="font-serif text-2xl leading-relaxed sm:text-3xl">
                You don't have to have everything figured out.
                Just keep showing up for yourself.
              </p>
            </div>

            <p className="mt-7 text-sm italic text-[#806E63]">
              With love, ♡
            </p>
          </div>

        </section>

        {/* Habit and daily to-do previews */}
        <section className="mt-7 grid gap-5 md:grid-cols-2">

          <a
            href="/habits"
            className="rounded-[26px] bg-[#DCE6D5]/80 p-6 transition hover:shadow-md"
          >
            <span className="text-3xl">✿</span>

            <p className="mt-4 text-xs uppercase tracking-[0.2em] text-[#68816D]">
              Today's habits
            </p>

            <h2 className="mt-2 font-serif text-2xl">
              Small steps, every day.
            </h2>

            <p className="mt-2 text-sm text-[#806E63]">
              Your daily habit progress will appear here.
            </p>
          </a>

          <a
            href="/todo"
            className="rounded-[26px] bg-[#C9DCE5]/65 p-6 transition hover:shadow-md"
          >
            <span className="text-3xl">♡</span>

            <p className="mt-4 text-xs uppercase tracking-[0.2em] text-[#68818D]">
              Today's little tasks
            </p>

            <h2 className="mt-2 font-serif text-2xl">
              One thing at a time.
            </h2>

            <p className="mt-2 text-sm text-[#806E63]">
              Your daily to-do list will appear here.
            </p>
          </a>

        </section>

        {/* Memory and journal */}
        <section className="mt-11">

          <p className="text-xs uppercase tracking-[0.25em] text-[#A47C78]">
            Little pieces of your life
          </p>

          <h2 className="mt-2 font-serif text-3xl">
            Your memories ♡
          </h2>

          <div className="mt-6 grid gap-5 md:grid-cols-2">

            <a
              href="/memory-jar"
              className="group overflow-hidden rounded-[28px] bg-[#FBF7ED] shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="relative flex h-48 items-center justify-center overflow-hidden bg-[#EBCFD0]/50">
                <div className="absolute left-8 top-7 h-24 w-20 rotate-[-8deg] rounded-lg border-4 border-white bg-[#DCE6D5] shadow-md" />
                <div className="absolute right-10 top-9 h-24 w-20 rotate-[8deg] rounded-lg border-4 border-white bg-[#DAD4E9] shadow-md" />
                <span className="relative z-10 font-serif text-5xl text-[#A47C78]">
                  ♡
                </span>
              </div>

              <div className="p-6">
                <p className="text-xs uppercase tracking-[0.2em] text-[#A47C78]">
                  Memory Jar
                </p>

                <h3 className="mt-2 font-serif text-2xl">
                  Little moments, forever.
                </h3>

                <p className="mt-2 text-sm text-[#806E63]">
                  Your everyday memories, one photo at a time.
                </p>
              </div>
            </a>

            <a
              href="/journal"
              className="group overflow-hidden rounded-[28px] bg-[#FBF7ED] shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="relative flex h-48 items-center justify-center overflow-hidden bg-[#DCE6D5]/80">
                <div className="absolute h-32 w-48 rotate-[-5deg] rounded-xl bg-[#FBF7ED] shadow-md" />
                <div className="relative z-10 text-center">
                  <span className="font-serif text-5xl text-[#A47C78]">
                    Dear diary...
                  </span>
                  <p className="mt-2 text-xs italic text-[#806E63]">
                    Five little things to remember
                  </p>
                </div>
              </div>

              <div className="p-6">
                <p className="text-xs uppercase tracking-[0.2em] text-[#A47C78]">
                  Your journal
                </p>

                <h3 className="mt-2 font-serif text-2xl">
                  A page for every day.
                </h3>

                <p className="mt-2 text-sm text-[#806E63]">
                  Your reflections, feelings and little memories.
                </p>
              </div>
            </a>

          </div>
        </section>

        {/* Footer */}
        <footer className="mt-12 border-t border-[#DCCFBA] py-8 text-center">
          <p className="font-serif text-base italic text-[#A47C78]">
            A beautiful place to become who you want to be. ♡
          </p>
        </footer>

      </div>
    </main>
  );
}
