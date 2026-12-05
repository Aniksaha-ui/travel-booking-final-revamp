import { ArrowLeft, BriefcaseBusiness, CalendarClock, KanbanSquare, Printer, UserRound } from 'lucide-react'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { VisaApplicationStatusBadge, VisaPaymentStatusBadge } from './StatusBadge.jsx'

export function VisaApplicationDetailsHeader({ application, isPrinting, onBack, onPrint }) {
  const summaryItems = [
    { label: 'Applicant', value: application.fullName, helper: application.applicantEmail, icon: UserRound },
    {
      label: 'Destination',
      value: application.countryName,
      helper: `${application.visaName} / ${application.packageTitle}`,
      icon: BriefcaseBusiness,
    },
    {
      label: 'Current Owner',
      value: application.assignedOfficerName,
      helper: application.userName,
      icon: KanbanSquare,
    },
    {
      label: 'Travel Date',
      value: application.travelDateLabel,
      helper: application.appliedAtLabel,
      icon: CalendarClock,
    },
  ]
  const initials = application.fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((name) => name.charAt(0))
    .join('')
    .toUpperCase()
  const reviewedDocuments = application.documents.filter((document) => document.reviewStatus !== 'pending').length

  return (
    <header className="app-page-header">
      <button
        type="button"
        onClick={onBack}
        className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-700 transition hover:text-primary-800"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to applications
      </button>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 gap-3.5">
          <span className="hidden h-12 w-12 shrink-0 place-items-center rounded-xl bg-primary-600 text-sm font-bold text-white shadow-lg shadow-primary-600/20 sm:grid">
            {initials || 'VA'}
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary-700">
              Visa application · {application.applicationNoLabel}
            </p>
            <h1 className="mt-1 break-words font-bold tracking-tight text-slate-900">{application.fullName}</h1>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              Travelling to <strong className="font-semibold text-slate-800">{application.countryName}</strong> on the{' '}
              <strong className="font-semibold text-slate-800">{application.packageTitle}</strong> visa package.
            </p>
          </div>
        </div>

        <Button variant="secondary" icon={Printer} onClick={onPrint} loading={isPrinting}>
          {isPrinting ? 'Printing...' : 'Print PDF'}
        </Button>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <VisaApplicationStatusBadge status={application.statusLabel} />
        <VisaPaymentStatusBadge status={application.paymentStatusLabel} />
        <Badge tone="primary">{application.visaName}</Badge>
        <Badge tone="neutral">Fee: {application.feeSnapshotLabel}</Badge>
        <Badge tone="info">
          {reviewedDocuments}/{application.documents.length} documents reviewed
        </Badge>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {summaryItems.map((item) => {
          const Icon = item.icon

          return (
            <article
              key={item.label}
              className="min-w-0 rounded-xl border border-primary-100 bg-white/90 p-4 shadow-sm"
            >
              <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary-50 text-primary-600">
                  <Icon size={16} />
                </span>
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">{item.label}</p>
              </div>
              <p className="mt-3 truncate text-sm font-semibold text-slate-900">{item.value}</p>
              <p className="mt-0.5 truncate text-xs text-slate-500">{item.helper}</p>
            </article>
          )
        })}
      </div>
    </header>
  )
}
