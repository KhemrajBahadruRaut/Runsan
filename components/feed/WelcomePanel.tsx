const topics = ["Finance", "Travel", "Technology", "Education", "Home"];

export default function WelcomePanel() {
  return (
    <section className="flex flex-col gap-6 rounded-panel bg-ink p-7 text-white sm:flex-row sm:items-end sm:justify-between lg:p-9">
      <div className="max-w-xl">
        <h1 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">
          Pull up a seat. Someone here has your answer.
        </h1>
        <p className="mt-3 text-white/70">
          Ask a question, share what you know, and join groups built around the things you care about.
        </p>
        <ul className="mt-5 flex flex-wrap gap-2">
          {topics.map((t) => (
            <li key={t}>
              <a
                href="#"
                className="block rounded-full border border-white/20 px-3.5 py-1 text-sm text-white/90 transition-colors hover:border-marigold hover:text-marigold"
              >
                {t}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <button className="shrink-0 rounded-full bg-marigold px-6 py-3 font-display font-bold text-ink transition-colors hover:bg-white">
        Ask a question
      </button>
    </section>
  );
}
