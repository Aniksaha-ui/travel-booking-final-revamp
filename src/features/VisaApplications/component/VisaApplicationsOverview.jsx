function OverviewCard({ label, value, toneClassName = 'text-slate-900' }) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-500">{label}</p>
      <p className={`mt-3 text-2xl font-black ${toneClassName}`}>{value}</p>
    </article>
  )
}

export function VisaApplicationsOverview({ metrics, pagination }) {
  return (
    <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
      <OverviewCard
        label="Matched Applications"
        value={pagination.total || metrics.totalCount}
        toneClassName="text-primary-600"
      />
      <OverviewCard label="Assigned On This Page" value={metrics.assignedCount} toneClassName="text-cyan-600" />
      <OverviewCard label="Paid On This Page" value={metrics.paidCount} toneClassName="text-emerald-600" />
      <OverviewCard label="In Progress" value={metrics.inProgressCount} toneClassName="text-amber-700" />
    </section>
  )
}
