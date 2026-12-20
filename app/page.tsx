
export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#F8F1DF] text-[#405447]">

      {/* Navigation */}
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 md:px-12">
        <a href="/" className="font-serif text-3xl font-bold tracking-tight">
          dear diary<span className="text-[#C58F91]">.</span>
        </a>

        <div className="hidden items-center gap-8 text-sm md:flex">
          <a href="#about" className="transition hover:text-[#B47F82]">Our story</a>
          <a href="#features" className="transition hover:text-[#B47F82]">Features</a>
          <a href="#about" className="transition hover:text-[#B47F82]">Why Dear Diary</a>
        </div>

        <div className="flex items-center gap-3">
          <a href="/login" className="hidden text-sm md:block">
            Log in
          </a>
          <a
            href="/signup"
            className="rounded-full bg-[#405447] px-5 py-3 text-sm text-white transition hover:bg-[#526B59]"
          >
            Sign up
          </a>
        </div>
      </nav>

      {/* Hero */}
      <section className="mx-auto grid max-w-7xl items-center gap-14 px-6 pb-24 pt-16 md:grid-cols-2 md:px-12 md:pb-32 md:pt-24">

        <div>
          <p className="mb-7 text-xs uppercase tracking-[0.3em] text-[#A47C78]">
            A little space, just for you ♡
          </p>

          <h1 className="font-serif text-6xl leading-[1.12] tracking-tight md:text-7xl lg:text-8xl">
            Your life,
            <br />
            <span className="text-[#B78385] italic">your story,</span>
            <br />
            your little world.
          </h1>

          <p className="mt-8 max-w-lg text-base leading-8 text-[#7D7568] md:text-lg">
            A beautiful place to dream, grow, remember and become
            the person you've always wanted to be. Every little
            part of your life deserves a place here.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <a
              href="/signup"
              className="rounded-full bg-[#405447] px-8 py-4 text-sm text-white shadow-lg shadow-[#405447]/10 transition hover:-translate-y-1 hover:bg-[#526B59]"
            >
              Create your little space ♡
            </a>

            <a
              href="#features"
              className="rounded-full border border-[#C9BDA9] px-8 py-4 text-sm transition hover:bg-white/50"
            >
              Explore Dear Diary
            </a>
          </div>

          <p className="mt-8 font-serif text-sm italic text-[#A47C78]">
            Made for the girl you're becoming.
          </p>
        </div>

        {/* Decorative scrapbook composition */}
        <div className="relative mx-auto h-[440px] w-full max-w-[500px] md:h-[540px]">

          <div className="absolute left-[8%] top-[8%] h-[76%] w-[76%] rotate-[-7deg] rounded-[4px] bg-white p-3 shadow-2xl shadow-[#756B59]/10">
            <div className="flex h-full flex-col items-center justify-center bg-[#E6DCD0] px-5 text-center">
              <span className="text-5xl">🌷</span>
              <p className="mt-5 font-serif text-3xl italic text-[#6B7763]">
                Dear me,
              </p>
              <p className="mt-3 max-w-[190px] font-serif text-lg leading-relaxed text-[#806E63]">
                Don't forget how far you've come.
              </p>
              <span className="mt-7 text-2xl text-[#B78385]">♡</span>
            </div>
          </div>

          <div className="absolute right-[3%] top-[4%] rotate-[8deg] rounded-sm bg-[#EBCFD0] px-6 py-7 shadow-xl shadow-[#756B59]/10">
            <p className="font-serif text-2xl italic text-[#795B5A]">
              Dream
            </p>
            <p className="font-serif text-2xl italic text-[#795B5A]">
              a little.
            </p>
            <p className="font-serif text-2xl italic text-[#795B5A]">
              Every day.
            </p>
            <p className="mt-3 text-right text-xl">✿</p>
          </div>

          <div className="absolute bottom-[7%] right-[1%] w-[55%] rotate-[5deg] rounded-sm bg-[#DCE6D5] p-6 shadow-xl shadow-[#756B59]/10">
            <p className="text-xs uppercase tracking-[0.2em] text-[#687B68]">
              A gentle reminder
            </p>
            <p className="mt-4 font-serif text-2xl leading-relaxed text-[#405447]">
              You are allowed to grow at your own pace.
            </p>
            <p className="mt-4 text-right text-xl">✧</p>
          </div>

          <div className="absolute bottom-[3%] left-[1%] rotate-[-12deg] rounded-full bg-[#DAD4E9] px-6 py-4 shadow-lg">
            <p className="font-serif text-lg italic text-[#71677F]">
              This is your year ♡
            </p>
          </div>

          <span className="absolute left-[1%] top-[1%] text-4xl text-[#B78385]">✿</span>
          <span className="absolute right-[8%] bottom-[2%] text-4xl text-[#A9B69F]">✧</span>
        </div>
      </section>

      {/* Introduction */}
      <section id="about" className="bg-[#F0E7D8] px-6 py-24 text-center md:px-12">
        <p className="text-xs uppercase tracking-[0.3em] text-[#A47C78]">
          A place to come home to yourself
        </p>

        <h2 className="mx-auto mt-6 max-w-3xl font-serif text-4xl leading-tight md:text-6xl">
          Life isn't just about getting things done.
          <span className="text-[#B78385] italic"> It's about living it.</span>
        </h2>

        <p className="mx-auto mt-7 max-w-2xl leading-8 text-[#7D7568]">
          Dear Diary brings your plans, little rituals, memories,
          dreams and reflections together in one private personal space.
          A place where you can organise your life without forgetting
          to enjoy it.
        </p>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl px-6 py-24 md:px-12">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-[#A47C78]">
            Everything that makes you, you
          </p>
          <h2 className="mt-5 font-serif text-4xl md:text-6xl">
            Your world, all in one place.
          </h2>
          <p className="mx-auto mt-5 max-w-xl leading-7 text-[#7D7568]">
            From the smallest daily habits to your biggest dreams,
            give every part of your journey a home.
          </p>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

          <div className="rounded-[28px] bg-[#EBCFD0] p-8">
            <span className="text-3xl">🌸</span>
            <h3 className="mt-5 font-serif text-2xl">Daily rituals</h3>
            <p className="mt-3 leading-7 text-[#795B5A]">
              Build gentle habits, make daily plans and celebrate
              the little things you accomplish.
            </p>
          </div>

          <div className="rounded-[28px] bg-[#DCE6D5] p-8">
            <span className="text-3xl">📖</span>
            <h3 className="mt-5 font-serif text-2xl">Your journal</h3>
            <p className="mt-3 leading-7 text-[#647363]">
              Write about your days, save your thoughts and
              make space for reflection.
            </p>
          </div>

          <div className="rounded-[28px] bg-[#DAD4E9] p-8">
            <span className="text-3xl">🫙</span>
            <h3 className="mt-5 font-serif text-2xl">Memory Jar</h3>
            <p className="mt-3 leading-7 text-[#71677F]">
              Keep one little photo for every day and watch
              your year turn into beautiful memories.
            </p>
          </div>

          <div className="rounded-[28px] bg-[#C9DCE5] p-8">
            <span className="text-3xl">✨</span>
            <h3 className="mt-5 font-serif text-2xl">Vision Board</h3>
            <p className="mt-3 leading-7 text-[#607986]">
              Bring your dreams and the life you're imagining
              together in one creative space.
            </p>
          </div>

          <div className="rounded-[28px] bg-[#EBCFD0] p-8">
            <span className="text-3xl">💌</span>
            <h3 className="mt-5 font-serif text-2xl">Future Letters</h3>
            <p className="mt-3 leading-7 text-[#795B5A]">
              Write letters to your future self and let
              time keep them sealed.
            </p>
          </div>

          <div className="rounded-[28px] bg-[#DCE6D5] p-8">
            <span className="text-3xl">🌱</span>
            <h3 className="mt-5 font-serif text-2xl">Your growth</h3>
            <p className="mt-3 leading-7 text-[#647363]">
              Follow your cybersecurity roadmap and
              celebrate how much you learn along the way.
            </p>
          </div>

        </div>
      </section>

      {/* Closing invitation */}
      <section id="get-started" className="bg-[#405447] px-6 py-24 text-center text-[#F8F1DF] md:px-12">
        <p className="text-xs uppercase tracking-[0.3em] text-[#DCE6D5]">
          Your story starts here
        </p>

        <h2 className="mx-auto mt-6 max-w-3xl font-serif text-5xl leading-tight md:text-7xl">
          Make room for the life you dream of.
        </h2>

        <p className="mx-auto mt-6 max-w-xl leading-8 text-[#E0DFD1]">
          Start creating a little space for your memories,
          your goals and everything in between.
        </p>

        <a
          href="/signup"
          className="mt-9 inline-block rounded-full bg-[#EBCFD0] px-9 py-4 text-sm font-medium text-[#405447] transition hover:-translate-y-1 hover:bg-white"
        >
          Begin your Dear Diary journey ♡
        </a>
      </section>

      {/* Footer */}
      <footer className="bg-[#F8F1DF] px-6 py-9 text-center">
        <p className="font-serif text-2xl">dear diary.</p>
        <p className="mt-3 text-sm text-[#8B7B6B]">
          Made with love, for the girl you're becoming. ♡
        </p>
        <p className="mt-5 text-xs text-[#A49A89]">
          © 2026 Dear Diary. A little world of your own.
        </p>
      </footer>

    </main>
  );
}
