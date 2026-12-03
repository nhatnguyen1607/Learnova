export function HomeMeter({ completed, total, label }: { completed: number; total: number; label: string }) {
  const maximum = Math.max(1, total);
  const value = Math.min(maximum, Math.max(0, completed));
  return <div className="home-meter" role="progressbar" aria-label={label}
    aria-valuemin={0} aria-valuemax={maximum} aria-valuenow={value}>
    <span style={{ width: (100 * value / maximum) + '%' }}/>
  </div>;
}