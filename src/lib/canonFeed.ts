export interface CanonArt {
  src?: string;
  url?: string;
  w: number;
  h: number;
}

export interface RawCanonNowItem {
  id: string;
  verb: string;
  medium?: string;
  title: string;
  creator?: string;
  href?: string;
  evidenceSource?: string;
  activityAt?: string;
  syncedAt?: string | null;
  syncStatus?: "ok" | "error" | "unknown" | "stale";
  art?: CanonArt;
}

export interface RawCanonFeed {
  generatedAt?: string;
  origin?: string;
  now?: RawCanonNowItem[];
}

export interface CanonMarginItem {
  id: string;
  verb: string;
  title: string;
  creator?: string;
  href?: string;
  art?: {
    url: string;
    w: number;
    h: number;
  };
}

export interface CanonMarginFeed {
  items: CanonMarginItem[];
  hasCurrent: boolean;
}

const DAY = 86_400_000;
const DEFAULT_FEED_URL = "https://dev.maxwellyoung.info/api/canon";
const CURRENT_VERBS = new Set(["in rotation", "watching", "playing", "reading"]);
const ALLOWED_DESTINATIONS = new Set([
  "music.apple.com",
  "openlibrary.org",
  "store.steampowered.com",
  "www.themoviedb.org",
]);

function isSyncHealthy(item: RawCanonNowItem, now: number): boolean {
  if (item.syncStatus === "error" || item.syncStatus === "stale") return false;
  if (item.evidenceSource === "manual") return true;
  if (item.syncStatus !== "ok") return false;
  const synced = Date.parse(item.syncedAt ?? "");
  return Number.isFinite(synced) && synced <= now && now - synced <= 2 * DAY;
}

function sanitizeHref(href?: string): string | undefined {
  if (!href) return undefined;
  try {
    const parsed = new URL(href);
    if (parsed.protocol !== "https:") return undefined;
    if (!ALLOWED_DESTINATIONS.has(parsed.hostname)) return undefined;
    if (parsed.username || parsed.password) return undefined;
    return parsed.toString();
  } catch {
    return undefined;
  }
}

function sanitizeArt(
  art: CanonArt | undefined,
  origin: string | undefined,
  generatedAt: string | undefined,
  allowedOrigins: Set<string>,
): CanonMarginItem["art"] | undefined {
  if (!art || typeof art.w !== "number" || typeof art.h !== "number") {
    return undefined;
  }
  if (!Number.isFinite(art.w) || !Number.isFinite(art.h) || art.w <= 0 || art.h <= 0) {
    return undefined;
  }

  let candidate = art.url;
  if (!candidate && art.src && origin) {
    const version = generatedAt ? `?v=${encodeURIComponent(generatedAt)}` : "";
    candidate = `${origin.replace(/\/$/, "")}${art.src}${version}`;
  }
  if (!candidate) return undefined;

  try {
    const parsed = new URL(candidate);
    if (!allowedOrigins.has(parsed.origin)) return undefined;
    if (!parsed.pathname.startsWith("/canon/")) return undefined;
    return { url: parsed.toString(), w: art.w, h: art.h };
  } catch {
    return undefined;
  }
}

function verbPriority(item: RawCanonNowItem): number {
  if (item.verb === "in rotation" || item.medium === "music") return 0;
  if (item.verb === "reading" || item.medium === "book") return 1;
  if (item.verb === "watching" || item.medium === "show" || item.medium === "movie") return 2;
  if (item.verb === "playing" || item.medium === "game") return 3;
  return 4;
}

export function normalizeCanonMarginFeed(
  raw: RawCanonFeed | null | undefined,
  options: { now?: number; feedUrl?: string } = {},
): CanonMarginFeed | null {
  if (!raw || !Array.isArray(raw.now) || raw.now.length === 0) return null;

  const now = options.now ?? Date.now();
  const feedUrl = options.feedUrl ?? DEFAULT_FEED_URL;
  const allowedOrigins = new Set<string>(["https://dev.maxwellyoung.info"]);
  try {
    allowedOrigins.add(new URL(feedUrl).origin);
  } catch {
    // Keep the default public origin only.
  }

  const ordered = [...raw.now].sort((a, b) => verbPriority(a) - verbPriority(b));
  const items: CanonMarginItem[] = [];

  for (const item of ordered) {
    if (!item || typeof item.id !== "string" || typeof item.title !== "string") continue;
    const title = item.title.trim();
    if (!title) continue;

    const activity = Date.parse(item.activityAt ?? "");
    const dated = Number.isFinite(activity) && activity > 0 && activity <= now;
    let verb = item.verb;

    if (verb === "watched") {
      if (!dated) continue;
    } else if (CURRENT_VERBS.has(verb)) {
      const recent = dated && now - activity <= 14 * DAY;
      const healthy = isSyncHealthy(item, now);
      if (!recent || !healthy) {
        if (verb === "watching") continue;
        verb = "catalogued";
      }
    }

    items.push({
      id: item.id,
      verb,
      title,
      creator: item.creator?.trim() || undefined,
      href: sanitizeHref(item.href),
      art: sanitizeArt(item.art, raw.origin, raw.generatedAt, allowedOrigins),
    });
  }

  if (items.length === 0) return null;

  return {
    items,
    hasCurrent: items.some((item) => CURRENT_VERBS.has(item.verb)),
  };
}

export async function getCanonMarginFeed(): Promise<CanonMarginFeed | null> {
  const feedUrl = process.env.CANON_FEED_URL ?? DEFAULT_FEED_URL;
  try {
    const response = await fetch(feedUrl, {
      next: { revalidate: 1800 },
      signal: AbortSignal.timeout(2500),
      headers: { Accept: "application/json" },
    });
    if (!response.ok) return null;
    const raw = (await response.json()) as RawCanonFeed;
    return normalizeCanonMarginFeed(raw, { feedUrl });
  } catch {
    return null;
  }
}
