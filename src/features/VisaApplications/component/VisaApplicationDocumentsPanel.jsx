import { ExternalLink } from 'lucide-react'
import { VISA_APPLICATIONS_EMPTY_STATE, VISA_DOCUMENT_STATUS_OPTIONS } from '../constants/visaApplications.constants'
import { VisaApplicationStatusBadge } from './StatusBadge.jsx'

export function VisaApplicationDocumentsPanel({
  activeAction,
  documentReviews,
  documents,
  onDocumentReviewChange,
  onVerifyDocument,
  requiredCount = 0,
}) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <header className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Documents</h2>
          <p className="mt-2 text-sm text-slate-500">
            Review uploads, leave verification notes, and approve or reject files without leaving the case workspace.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          <span className="inline-flex items-center rounded-full border border-slate-300 bg-slate-50 px-3 py-1 text-slate-700">
            {documents.length} uploaded
          </span>
          <span className="inline-flex items-center rounded-full border border-slate-300 bg-slate-50 px-3 py-1 text-slate-500">
            {requiredCount} required
          </span>
        </div>
      </header>

      <div className="hidden overflow-x-auto p-5 md:block">
        <table className="w-full min-w-[940px] border-collapse overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
          <thead>
            <tr className="bg-white text-left text-[11px] font-bold uppercase tracking-[0.08em] text-slate-500">
              <th className="px-4 py-3">Document</th>
              <th className="px-4 py-3">Uploaded By</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Review</th>
              <th className="px-4 py-3">Updated</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {documents.length ? (
              documents.map((document) => {
                const review = documentReviews[document.id] ?? {
                  remarks: '',
                  status: document.reviewStatus,
                }

                return (
                  <tr
                    key={document.id}
                    className="border-t border-slate-200 align-top text-sm text-slate-700 transition hover:bg-white/70"
                  >
                    <td className="px-4 py-4">
                      <div className="font-semibold text-slate-900">{document.label}</div>
                      <div className="mt-1 text-xs text-slate-500">{document.originalName}</div>
                      <div className="text-xs text-slate-500">{document.fileSizeLabel}</div>
                    </td>
                    <td className="px-4 py-4">
                      <div>{document.uploadedByName}</div>
                      <div className="mt-1 text-xs text-slate-500">{document.createdAtLabel}</div>
                    </td>
                    <td className="px-4 py-4">
                      <VisaApplicationStatusBadge status={document.reviewStatusLabel} />
                      {document.reviewedByName && document.reviewedByName !== '-' ? (
                        <div className="mt-2 text-xs text-slate-500">By {document.reviewedByName}</div>
                      ) : null}
                    </td>
                    <td className="px-4 py-4">
                      <div className="space-y-2">
                        <select
                          className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none"
                          value={review.status}
                          onChange={(event) => onDocumentReviewChange(document.id, 'status', event.target.value)}
                        >
                          {VISA_DOCUMENT_STATUS_OPTIONS.map((statusOption) => (
                            <option key={statusOption.value} value={statusOption.value}>
                              {statusOption.label}
                            </option>
                          ))}
                        </select>
                        <textarea
                          rows={2}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none"
                          placeholder="Enter remarks"
                          value={review.remarks}
                          onChange={(event) => onDocumentReviewChange(document.id, 'remarks', event.target.value)}
                        />
                      </div>
                    </td>
                    <td className="px-4 py-4">{document.updatedAtLabel}</td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-2">
                        {document.filePath ? (
                          <a
                            href={document.filePath}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold uppercase tracking-[0.08em] text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                          >
                            <ExternalLink size={14} />
                            View File
                          </a>
                        ) : null}
                        <button
                          type="button"
                          className="refund-action-button"
                          disabled={activeAction === `document-${document.id}`}
                          onClick={() => onVerifyDocument(document.id)}
                        >
                          {activeAction === `document-${document.id}` ? 'Verifying...' : 'Verify'}
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })
            ) : (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-sm text-slate-500">
                  {VISA_APPLICATIONS_EMPTY_STATE.noDocuments}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="space-y-3 p-4 md:hidden">
        {documents.length ? (
          documents.map((document) => {
            const review = documentReviews[document.id] ?? {
              remarks: '',
              status: document.reviewStatus,
            }

            return (
              <article key={document.id} className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-sm font-bold text-slate-900">{document.label}</p>
                    <p className="mt-0.5 break-all text-xs text-slate-500">{document.originalName}</p>
                    <p className="text-xs text-slate-400">
                      {document.fileSizeLabel} · Uploaded by {document.uploadedByName}
                    </p>
                  </div>
                  <VisaApplicationStatusBadge status={document.reviewStatusLabel} />
                </div>

                <div className="mt-3 space-y-2 border-t border-slate-200/80 pt-3">
                  <select
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none"
                    value={review.status}
                    onChange={(event) => onDocumentReviewChange(document.id, 'status', event.target.value)}
                  >
                    {VISA_DOCUMENT_STATUS_OPTIONS.map((statusOption) => (
                      <option key={statusOption.value} value={statusOption.value}>
                        {statusOption.label}
                      </option>
                    ))}
                  </select>
                  <textarea
                    rows={2}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none"
                    placeholder="Enter remarks"
                    value={review.remarks}
                    onChange={(event) => onDocumentReviewChange(document.id, 'remarks', event.target.value)}
                  />
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-slate-500">Updated {document.updatedAtLabel}</span>
                  <div className="flex flex-wrap items-center gap-2">
                    {document.filePath ? (
                      <a
                        href={document.filePath}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold uppercase tracking-[0.06em] text-slate-700"
                      >
                        <ExternalLink size={13} />
                        View
                      </a>
                    ) : null}
                    <button
                      type="button"
                      className="refund-action-button"
                      disabled={activeAction === `document-${document.id}`}
                      onClick={() => onVerifyDocument(document.id)}
                    >
                      {activeAction === `document-${document.id}` ? 'Verifying...' : 'Verify'}
                    </button>
                  </div>
                </div>
              </article>
            )
          })
        ) : (
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
            {VISA_APPLICATIONS_EMPTY_STATE.noDocuments}
          </div>
        )}
      </div>
    </section>
  )
}
