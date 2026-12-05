import { Activity, Clock3, Database, History, RefreshCcw, Route, ServerCog, ShieldCheck, Users } from 'lucide-react'
import dayjs from 'dayjs'
import { Alert, Button, PageContainer, PageHeader, PageHeaderMeta } from '../../../components/ui'
import { MONITORING_COPY } from '../constants/monitoring.constants'
import useMonitoring from '../hooks/useMonitoring'
import { MonitoringOverview } from '../component/MonitoringOverview.jsx'
import { MonitoringTable } from '../component/MonitoringTable.jsx'
import {
  controllerReportColumns,
  dailyReportColumns,
  requestHistoryColumns,
  routePerformanceColumns,
  sqlLogColumns,
  userReportColumns,
} from '../component/monitoringColumns.jsx'

export default function MonitoringPage() {
  const { data, error, isLoading, lastUpdatedAt, refresh } = useMonitoring()
  const latestCount = data.summary.latestRequestCount
  const lastUpdatedLabel = lastUpdatedAt ? dayjs(lastUpdatedAt).format('h:mm:ss A') : 'Not refreshed yet'

  return (
    <PageContainer>
      <PageHeader
        icon={ShieldCheck}
        eyebrow="System"
        title={`${MONITORING_COPY.title} based on last ${latestCount} request(s)`}
        description={MONITORING_COPY.subtitle}
        meta={
          <PageHeaderMeta icon={Activity} tone="success">
            {MONITORING_COPY.liveBadge}
          </PageHeaderMeta>
        }
        actions={
          <Button variant="secondary" icon={RefreshCcw} loading={isLoading} onClick={refresh}>
            Refresh
          </Button>
        }
      />

      <MonitoringOverview isLoading={isLoading} summary={data.summary} />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500 shadow-sm sm:px-5">
        <span className="inline-flex items-center gap-2 font-semibold text-slate-700">
          <Clock3 size={16} className="text-slate-400" />
          Last updated: {lastUpdatedLabel}
        </span>
        <span>{data.summary.slowQueriesLabel} slow queries currently tracked</span>
      </div>

      <Alert>{error}</Alert>

      <MonitoringTable
        columns={dailyReportColumns}
        emptyMessage="No daily monitoring summary found."
        icon={<Clock3 size={16} className="text-primary-600" />}
        rows={data.dailyReport}
        title="Daily Summary"
      />

      <MonitoringTable
        columns={routePerformanceColumns}
        emptyMessage="No route performance records found."
        getRowClassName={(row) => (row.isSlow ? 'is-warning' : '')}
        icon={<Route size={16} className="text-emerald-600" />}
        rows={data.routeReport}
        title="Route Performance"
      />

      <MonitoringTable
        columns={controllerReportColumns}
        emptyMessage="No controller load records found."
        icon={<ServerCog size={16} className="text-cyan-600" />}
        rows={data.controllerReport}
        title="Controller Load"
      />

      <MonitoringTable
        columns={userReportColumns}
        emptyMessage="No user activity records found."
        icon={<Users size={16} className="text-amber-700" />}
        rows={data.userReport}
        title="User Activity"
      />

      <MonitoringTable
        columns={requestHistoryColumns}
        emptyMessage="No recent request history found."
        icon={<History size={16} className="text-primary-600" />}
        rows={data.requestReport}
        title="Recent Requests"
      />

      <MonitoringTable
        columns={sqlLogColumns}
        emptyMessage="No SQL logs found."
        getRowClassName={(row) => (row.isSlow ? 'is-warning' : '')}
        icon={<Database size={16} className="text-rose-600" />}
        rows={data.latestLogs}
        title="Latest SQL Logs"
      />
    </PageContainer>
  )
}
