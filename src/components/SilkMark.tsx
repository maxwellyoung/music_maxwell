// The Silk glyph, masked so it takes the surrounding text colour and follows
// hover and the ledger light switch instead of carrying its own fills.
export default function SilkMark({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 bg-current ${className}`}
      style={{
        WebkitMask: "url(/icons/silk-mark.svg) center / contain no-repeat",
        mask: "url(/icons/silk-mark.svg) center / contain no-repeat",
      }}
    />
  );
}
