interface StatCardProps {
  label: string
  value: string
  sub?: string
  accent?: string
}

export function StatCard({ label, value, sub, accent = '#6366f1' }: StatCardProps) {
  return (
    <div className="stat-card interactive-card">
      <p className="stat-label">{label}</p>
      <p className="stat-value" style={{ color: accent }}>
        {value}
      </p>
      {sub && <p className="stat-sub">{sub}</p>}
    </div>
  )
}
