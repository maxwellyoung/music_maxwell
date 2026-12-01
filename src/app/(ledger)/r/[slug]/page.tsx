import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import LedgerLightSwitch from "~/components/LedgerLightSwitch";
import LedgerWordmark from "~/components/LedgerWordmark";
import MinimalExcerpt from "~/components/MinimalExcerpt";
import releases, { getReleaseBySlug } from "~/data/releases";
import {
  createReleaseDescription,
  createReleaseMetadata,
} from "~/lib/releaseMetadata";

type Props = { params: Promise<{ slug: string }> };

const year = (date?: string) => date?.match(/\d{4}$/)?.[0] ?? "";

const formatDateline = (date: string) => {
  const trimmed = date.trim();
  if (/^\d{4}$/.test(trimmed)) return trimmed;
  const monthYear = /^([A-Za-z]+)\s+\d{1,2},\s*(\d{4})$/.exec(trimmed);
  if (monthYear) return `${monthYear[1]} ${monthYear[2]}`;
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return trimmed;
  return parsed.toLocaleDateString("en-NZ", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
};

const streamingEntries = (release: (typeof releases)[number]) =>
  [
    { label: "Spotify", href: release.links.spotify },
    { label: "Apple Music", href: release.links.appleMusic },
    { label: "YouTube", href: release.links.youtube },
    { label: "Tidal", href: release.links.tidal },
    { label: "Pandora", href: release.links.pandora },
    { label: "All platforms", href: release.links.smartLink },
  ].filter((entry): entry is { label: string; href: string } =>
    Boolean(entry.href),
  );

export function generateStaticParams() {
  return releases.map((release) => ({ slug: release.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const release = getReleaseBySlug((await params).slug);
  if (!release) return {};
  return createReleaseMetadata(release, {
    description: createReleaseDescription(release),
  });
}

export default async function MinimalReleasePage({ params }: Props) {
  const release = getReleaseBySlug((await params).slug);
  if (!release) notFound();

  const index = releases.findIndex((r) => r.slug === release.slug);
  const prev = releases[index - 1];
  const next = releases[index + 1];
  const lyricVersions = Object.entries(release.lyrics ?? {});
  const listenLinks = streamingEntries(release);

  return (
    <main className="ledger min-h-svh bg-(--ledger-paper) text-(--ledger-ink)">
      <header className="flex items-baseline justify-between px-6 pt-10 sm:px-12 lg:px-20">
        <Link
          href="/"
          className="leading-none transition hover:opacity-60"
          aria-label="Maxwell Young — index"
        >
          <LedgerWordmark />
        </Link>
        <Link
          href="/"
          className="text-sm leading-none text-(--ledger-secondary) transition hover:text-(--ledger-ink)"
        >
          ← index
        </Link>
      </header>

      <div className="px-6 pt-16 pb-20 sm:px-12 lg:px-20">
        <article className="max-w-2xl">
          {release.releaseDate && (
            <p className="mb-4 font-mono text-xs tracking-tight text-(--ledger-secondary)">
              Aotearoa, {formatDateline(release.releaseDate)}.
            </p>
          )}
          <div className="flex items-start justify-between gap-8">
            <div>
              <h1 className="mb-0 text-2xl font-medium tracking-[-0.01em]">
                {release.title}
              </h1>
              <p className="mt-1 text-sm text-(--ledger-secondary) tabular-nums">
                {release.releaseType?.toLowerCase() ?? "release"}
                {release.releaseDate ? ` · ${release.releaseDate}` : ""}
                {release.duration ? ` · ${release.duration}` : ""}
              </p>
            </div>
            <div
              className="relative h-24 w-24 shrink-0 sm:h-32 sm:w-32"
              style={{ viewTransitionName: "release-cover" }}
            >
              <Image
                src={release.artwork}
                alt={`${release.title} artwork`}
                fill
                priority
                sizes="8rem"
                className="object-cover"
              />
            </div>
          </div>

          {release.details && release.details.length > 0 && (
            <dl className="mt-8 max-w-prose text-sm leading-7 text-(--ledger-secondary)">
              {release.details.map((detail) => (
                <div key={detail.label} className="flex gap-3">
                  <dt className="w-24 shrink-0 text-(--ledger-secondary)">
                    {detail.label}
                  </dt>
                  <dd>{detail.value}</dd>
                </div>
              ))}
            </dl>
          )}

          {(listenLinks.length > 0 || release.releasePath) && (
            <div className="mt-10 flex flex-wrap gap-x-5 gap-y-2 border-t border-[rgb(var(--ledger-ink-rgb)/0.10)] pt-4 text-sm">
              {listenLinks.map(({ label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-[rgb(var(--ledger-ink-rgb)/0.25)] underline-offset-4 transition hover:decoration-(--ledger-ink)"
                >
                  {label}
                </a>
              ))}
              {release.releasePath &&
                release.releasePath !== `/r/${release.slug}` && (
                  <Link
                    href={release.releasePath}
                    className="text-(--ledger-secondary) transition hover:text-(--ledger-ink)"
                  >
                    Enter the release room ↗
                  </Link>
                )}
            </div>
          )}

          {release.previewUrl && (
            <div className="mt-8">
              <MinimalExcerpt src={release.previewUrl} title={release.title} />
            </div>
          )}

          {lyricVersions.length > 0 && (
            <section className="mt-12 border-t border-[rgb(var(--ledger-ink-rgb)/0.10)] pt-4">
              {lyricVersions.map(([version, text]) => (
                <details key={version} className="group py-2">
                  <summary className="cursor-pointer list-none text-sm font-medium transition hover:text-(--ledger-secondary)">
                    <span className="mr-2 inline-block text-(--ledger-secondary) transition-transform group-open:rotate-90">
                      ›
                    </span>
                    {lyricVersions.length > 1
                      ? `Lyrics — ${version}`
                      : "Lyrics"}
                  </summary>
                  <p className="mt-4 max-w-prose pl-5 text-sm leading-7 whitespace-pre-line text-[rgb(var(--ledger-ink-rgb)/0.70)]">
                    {text}
                  </p>
                </details>
              ))}
              {release.credits && (
                <details className="group border-t border-[rgb(var(--ledger-ink-rgb)/0.10)] py-2">
                  <summary className="cursor-pointer list-none text-sm font-medium transition hover:text-(--ledger-secondary)">
                    <span className="mr-2 inline-block text-(--ledger-secondary) transition-transform group-open:rotate-90">
                      ›
                    </span>
                    Notes on the record
                  </summary>
                  <ol className="mt-4 max-w-prose space-y-1 pl-5 font-mono text-xs leading-6 text-[rgb(var(--ledger-ink-rgb)/0.60)]">
                    {release.credits
                      .split("\n")
                      .filter(Boolean)
                      .map((line, index) => (
                        <li key={index} className="flex gap-3">
                          <span className="shrink-0 text-(--ledger-secondary) tabular-nums">
                            {index + 1}.
                          </span>
                          <span>{line}</span>
                        </li>
                      ))}
                  </ol>
                </details>
              )}
            </section>
          )}
        </article>

        <nav
          className="mt-16 flex max-w-2xl justify-between gap-6 border-t border-[rgb(var(--ledger-ink-rgb)/0.10)] pt-4 text-sm"
          aria-label="Adjacent releases"
        >
          {prev ? (
            <Link
              href={`/r/${prev.slug}`}
              data-ledger-prev
              className="text-(--ledger-secondary) transition hover:text-(--ledger-ink)"
            >
              ← {prev.title}
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link
              href={`/r/${next.slug}`}
              data-ledger-next
              className="text-right text-(--ledger-secondary) transition hover:text-(--ledger-ink)"
            >
              {next.title} →
            </Link>
          ) : (
            <span />
          )}
        </nav>

        <footer className="mt-24 max-w-2xl border-t border-[rgb(var(--ledger-ink-rgb)/0.12)] pt-4">
          <div className="flex items-baseline justify-between gap-8 text-xs text-(--ledger-secondary)">
            <span className="tabular-nums">
              {year(release.releaseDate) || "—"} · Maxwell Young
            </span>
            <LedgerLightSwitch />
          </div>
        </footer>
      </div>
    </main>
  );
}
