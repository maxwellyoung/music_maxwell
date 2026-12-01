import assert from "node:assert/strict";
import test from "node:test";
import { normalizeCanonMarginFeed, type RawCanonFeed } from "./canonFeed.ts";

const NOW = Date.parse("2026-12-01T12:00:00Z");

const SAMPLE_FEED: RawCanonFeed = {
  generatedAt: "2026-12-01",
  origin: "https://dev.maxwellyoung.info",
  now: [
    {
      id: "jellyfin:1",
      verb: "watching",
      medium: "show",
      title: "Widow's Bay",
      creator: "Apple TV",
      evidenceSource: "jellyfin",
      activityAt: "2026-11-30T13:48:24.333Z",
      syncedAt: "2026-12-01T02:30:47.062Z",
      syncStatus: "ok",
      href: "https://www.themoviedb.org/tv/270476",
      art: {
        src: "/canon/watched.jpg",
        url: "https://dev.maxwellyoung.info/canon/watched.jpg?v=2026-12-01",
        w: 245,
        h: 360,
      },
    },
    {
      id: "steam:1569580",
      verb: "playing",
      medium: "game",
      title: "Blue Prince",
      creator: "Dogubomb",
      evidenceSource: "steam",
      activityAt: "2026-11-29T09:55:27.000Z",
      syncedAt: "2026-12-01T02:30:45.987Z",
      syncStatus: "ok",
      href: "https://store.steampowered.com/app/1569580/",
      art: {
        src: "/canon/playing.jpg",
        url: "https://dev.maxwellyoung.info/canon/playing.jpg?v=2026-12-01",
        w: 240,
        h: 360,
      },
    },
    {
      id: "applebooks:1",
      verb: "reading",
      medium: "book",
      title: "The Creative Gene",
      creator: "Hideo Kojima",
      evidenceSource: "applebooks",
      activityAt: "2026-11-29T00:48:02.316Z",
      syncedAt: "2026-12-01T02:30:44.849Z",
      syncStatus: "ok",
      href: "https://openlibrary.org/search?q=The%20Creative%20Gene",
      art: {
        src: "/canon/reading.jpg",
        url: "https://dev.maxwellyoung.info/canon/reading.jpg?v=2026-12-01",
        w: 240,
        h: 360,
      },
    },
    {
      id: "applemusic:split-enz",
      verb: "in rotation",
      medium: "music",
      title: "Mental Notes",
      creator: "Split Enz",
      evidenceSource: "applemusic",
      activityAt: "2026-12-01T02:30:45.253Z",
      syncedAt: "2026-12-01T02:30:45.274Z",
      syncStatus: "ok",
      href: "https://music.apple.com/nz/search?term=Mental%20Notes",
      art: {
        src: "/canon/rotation.jpg",
        url: "https://dev.maxwellyoung.info/canon/rotation.jpg?v=2026-12-01",
        w: 360,
        h: 320,
      },
    },
  ],
};

test("puts music in rotation first and preserves valid public items", () => {
  const result = normalizeCanonMarginFeed(SAMPLE_FEED, { now: NOW });
  assert.ok(result);
  assert.equal(result.hasCurrent, true);
  assert.deepEqual(
    result.items.map((item) => item.verb),
    ["in rotation", "reading", "watching", "playing"],
  );
  assert.equal(result.items[0]?.title, "Mental Notes");
  assert.equal(
    result.items[0]?.art?.url,
    "https://dev.maxwellyoung.info/canon/rotation.jpg?v=2026-12-01",
  );
});

test("downgrades stale items to catalogued and drops stale watching claims", () => {
  const staleNow = Date.parse("2026-12-20T12:00:00Z");
  const result = normalizeCanonMarginFeed(SAMPLE_FEED, { now: staleNow });
  assert.ok(result);
  assert.equal(result.hasCurrent, false);
  assert.equal(
    result.items.some((item) => item.title === "Widow's Bay"),
    false,
  );
  assert.ok(result.items.every((item) => item.verb === "catalogued"));
});

test("strips untrusted outbound links and foreign art origins", () => {
  const result = normalizeCanonMarginFeed(
    {
      generatedAt: "2026-12-01",
      now: [
        {
          id: "applemusic:test",
          verb: "in rotation",
          medium: "music",
          title: "Test Album",
          evidenceSource: "manual",
          activityAt: "2026-12-01T01:00:00Z",
          href: "https://evil.example/phish",
          art: { url: "https://evil.example/canon/x.jpg", w: 300, h: 300 },
        },
      ],
    },
    { now: NOW },
  );

  assert.ok(result);
  assert.equal(result.items[0]?.href, undefined);
  assert.equal(result.items[0]?.art, undefined);
});

test("returns null when feed is empty", () => {
  assert.equal(normalizeCanonMarginFeed({ now: [] }, { now: NOW }), null);
  assert.equal(normalizeCanonMarginFeed(null, { now: NOW }), null);
});
