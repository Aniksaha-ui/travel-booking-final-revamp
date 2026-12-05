import { CheckCheck, ClipboardList, KanbanSquare, ShieldAlert } from 'lucide-react'
import { useMemo } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { DashboardMetricCard, MetricGrid } from '../../../components/ui'
import { DashboardSection } from '../../../components/ui/DashboardSection'
import { buildTicketMetrics, formatCompactCount } from '../utils/ticketUtils'

function TicketStatusTooltip({ active, payload, label }) {
  if (!active || !payload?.length) {
    return null
  }

  return (
    <div className="min-w-[160px] rounded-lg border border-slate-200 bg-white px-4 py-3 text-xs shadow-2xl">
      <p className="mb-2 font-bold text-slate-900">{label}</p>
      <div className="flex items-center justify-between gap-3">
        <span className="text-slate-600">Tickets</span>
        <span className="font-semibold text-slate-900">{payload[0].value}</span>
      </div>
    </div>
  )
}

function SnapshotRow({ eyebrow, value, tone = 'neutral' }) {
  const toneClassName =
    tone === 'positive' ? 'text-emerald-600' : tone === 'negative' ? 'text-rose-600' : 'text-slate-900'

  return (
    <article className="border-b border-slate-200 px-5 py-4 last:border-b-0">
      <p className="text-[11px] font-bold uppercase text-primary-600">{eyebrow}</p>
      <p className={`mt-2 text-sm font-semibold ${toneClassName}`}>{value}</p>
    </article>
  )
}

function EmptyState({ message }) {
  return (
    <div className="flex min-h-[220px] items-center justify-center px-5 py-8 text-center text-sm font-medium text-slate-500">
      {message}
    </div>
  )
}

export function TicketManagementOverview({ isLoading, tickets }) {
  const metrics = useMemo(() => buildTicketMetrics(tickets), [tickets])

  const summaryItems = [
    {
      label: 'Pending Issues',
      value: formatCompactCount(metrics.pendingCount),
      icon: ShieldAlert,
      tone: 'amber',
    },
    {
      label: 'Active Board',
      value: formatCompactCount(metrics.boardVolume),
      icon: KanbanSquare,
      tone: 'blue',
    },
    {
      label: 'Closed Tickets',
      value: formatCompactCount(metrics.closedCount),
      icon: CheckCheck,
      tone: 'emerald',
    },
    {
      label: 'Acceptance Rate',
      value: metrics.acceptedRatioLabel,
      icon: ClipboardList,
      tone: 'cyan',
    },
  ]

  return (
    <>
      <MetricGrid>
        {summaryItems.map((item) => (
          <DashboardMetricCard
            key={item.label}
            icon={item.icon}
            label={item.label}
            tone={item.tone}
            value={item.value}
          />
        ))}
      </MetricGrid>

      <section className="mb-6 grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(320px,0.95fr)]">
        <DashboardSection
          title="Ticket Status Distribution"
          icon={<KanbanSquare size={16} className="text-primary-600" />}
          action={
            <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-500">
              {metrics.totalTickets} total
            </span>
          }
          bodyClassName="border-t border-slate-200 p-5"
        >
          {isLoading ? (
            <EmptyState message="Loading ticket summary..." />
          ) : metrics.totalTickets ? (
            <div className="h-[320px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics.chartItems} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
                  <XAxis axisLine={false} dataKey="key" tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} />
                  <YAxis
                    allowDecimals={false}
                    axisLine={false}
                    tick={{ fill: '#64748b', fontSize: 11 }}
                    tickLine={false}
                    width={36}
                  />
                  <Tooltip cursor={{ fill: 'rgb(15 23 42 / 0.04)' }} content={<TicketStatusTooltip />} />
                  <Bar dataKey="total" radius={[8, 8, 0, 0]}>
                    {metrics.chartItems.map((item) => (
                      <Cell key={item.key} fill={item.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState message="No ticket distribution is available yet." />
          )}
        </DashboardSection>

        <DashboardSection
          title="Operations Snapshot"
          icon={<ClipboardList size={16} className="text-cyan-600" />}
          bodyClassName="border-t border-slate-200"
        >
          {isLoading ? (
            <EmptyState message="Preparing the latest queue snapshot..." />
          ) : (
            <div>
              <SnapshotRow eyebrow="Oldest Pending Issue" value={metrics.oldestPendingLabel} tone="negative" />
              <SnapshotRow eyebrow="Oldest Active Ticket" value={metrics.oldestProcessingLabel} />
              <SnapshotRow eyebrow="Accepted From Queue" value={metrics.acceptedRatioLabel} tone="positive" />
              <SnapshotRow eyebrow="Closed From Accepted" value={metrics.closureRatioLabel} tone="positive" />
            </div>
          )}
        </DashboardSection>
      </section>
    </>
  )
}
