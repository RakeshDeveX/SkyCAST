export function Footer() {
  return (
    <footer className="mt-10 border-t border-slate-400/[0.08] py-6 text-center text-xs font-light tracking-wide text-slate-300/65">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 sm:flex-row sm:px-6 lg:px-8">
        <p>
          <span className="font-display text-sm font-normal tracking-wider text-slate-200/90">
            SkyCAST
          </span>{' '}
          &mdash; Live weather, geocoding, and air quality data powered by{' '}
          <a
            href="https://open-meteo.com/"
            target="_blank"
            rel="noreferrer"
            className="text-sky-300/90 underline decoration-sky-300/35 underline-offset-4 transition hover:text-sky-200"
          >
            Open-Meteo
          </a>
          .
        </p>
        <p className="italic">Updates automatically every 10 minutes.</p>
      </div>
    </footer>
  );
}
