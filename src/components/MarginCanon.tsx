import MarginCanonList from "~/components/MarginCanonList";
import { getCanonMarginFeed } from "~/lib/canonFeed";

// Server-only marginalia; streamed under Suspense so the index paints first.
// Renders nothing when the feed is empty or unreachable.
export default async function MarginCanon() {
  const feed = await getCanonMarginFeed();
  if (!feed || feed.items.length === 0) return null;

  return <MarginCanonList items={feed.items} hasCurrent={feed.hasCurrent} />;
}
