export default function Sparkline({ data, up }: { data: number[]; up: boolean }) {
  if (data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const points = data
    .map((v, i) => `${(i / (data.length - 1)) * 64},${20 - ((v - min) / range) * 18}`)
    .join(" ");
  return (
    <svg width="64" height="22" viewBox="0 0 64 22" aria-hidden="true" className="shrink-0">
      <polyline points={points} fill="none" stroke={up ? "#16C784" : "#EA3943"} strokeWidth="1.6" />
    </svg>
  );
}
