import { Download, ExternalLink, FileText } from 'lucide-react'
import { buttonClassName } from '../../../components/ui/buttonStyles'
import { Drawer } from '../../../components/ui/Drawer'

/** Archived monthly report rendered inline, with open/download actions. */
export function DailyBalanceReportViewer({ onClose, report }) {
  const canPreview = Boolean(report?.fileUrl)

  return (
    <Drawer
      open={Boolean(report)}
      onClose={onClose}
      eyebrow="Archived report"
      title={report?.reportName ?? 'Daily balance report'}
      subtitle={[
        report?.reportMonthLabel !== '-' && report?.reportMonthLabel,
        report?.createdAtLabel && report.createdAtLabel !== '-' && `Generated ${report.createdAtLabel}`,
      ]
        .filter(Boolean)
        .join(' · ')}
      width="5xl"
      noPadding
      contentClassName="flex flex-col overflow-hidden bg-slate-100"
      headerAction={
        canPreview ? (
          <a
            href={report.fileUrl}
            target="_blank"
            rel="noreferrer"
            className={buttonClassName({ variant: 'secondary', size: 'sm' })}
          >
            <ExternalLink className="h-4 w-4" />
            <span className="hidden sm:inline">Open</span>
          </a>
        ) : null
      }
      footer={
        canPreview ? (
          <a href={report.fileUrl} target="_blank" rel="noreferrer" download className={buttonClassName({})}>
            <Download className="h-4 w-4" />
            Download report
          </a>
        ) : null
      }
    >
      {canPreview ? (
        <iframe
          src={report.fileUrl}
          title={report.reportName}
          className="h-full w-full flex-1 bg-white"
          style={{ border: 0 }}
        />
      ) : (
        <div className="m-4 flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 text-center sm:m-6">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-primary-50 text-primary-600">
            <FileText className="h-6 w-6" />
          </span>
          <p className="mt-4 text-base font-semibold text-slate-900">Preview unavailable</p>
          <p className="mt-1 text-sm text-slate-500">This report does not include a previewable file path.</p>
        </div>
      )}
    </Drawer>
  )
}
