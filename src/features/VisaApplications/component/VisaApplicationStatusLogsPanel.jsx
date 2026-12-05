import { VISA_APPLICATIONS_EMPTY_STATE } from '../constants/visaApplications.constants'

export function VisaApplicationStatusLogsPanel({ statusLogs }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <header className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Status Timeline</h2>
          <p className="mt-2 text-sm text-slate-500">
            Follow every application transition with who changed it, when it moved, and the note left behind.
          </p>
        </div>

        <span className="inline-flex items-center self-start rounded-full border border-slate-300 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700">
          {statusLogs.length} updates
        </span>
      </header>

      <div className="hidden overflow-x-auto p-5 md:block">
        <table className="w-full min-w-[640px] border-collapse overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
          <thead>
            <tr className="bg-white text-left text-[11px] font-bold uppercase tracking-[0.08em] text-slate-500">
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Changed By</th>
              <th className="px-4 py-3">Transition</th>
              <th className="px-4 py-3">Note</th>
            </tr>
          </thead>
          <tbody>
            {statusLogs.length ? (
              statusLogs.map((log) => (
                <tr
                  key={log.id}
                  className="border-t border-slate-200 text-sm text-slate-700 transition hover:bg-white/70"
                >
                  <td className="px-4 py-4">{log.createdAtLabel}</td>
                  <td className="px-4 py-4">{log.changedByName}</td>
                  <td className="px-4 py-4">
                    <span className="text-slate-500">{log.oldStatusLabel}</span> {' → '}
                    <span className="font-semibold text-slate-900">{log.newStatusLabel}</span>
                  </td>
                  <td className="px-4 py-4">{log.note}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-sm text-slate-500">
                  {VISA_APPLICATIONS_EMPTY_STATE.noLogs}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="space-y-3 p-4 md:hidden">
        {statusLogs.length ? (
          statusLogs.map((log) => (
            <article key={log.id} className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span className="font-semibold text-slate-700">{log.changedByName}</span>
                <span>{log.createdAtLabel}</span>
              </div>
              <p className="mt-2 text-sm text-slate-700">
                <span className="text-slate-500">{log.oldStatusLabel}</span>
                {' → '}
                <span className="font-semibold text-slate-900">{log.newStatusLabel}</span>
              </p>
              {log.note ? <p className="mt-1.5 break-words text-xs leading-5 text-slate-600">{log.note}</p> : null}
            </article>
          ))
        ) : (
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
            {VISA_APPLICATIONS_EMPTY_STATE.noLogs}
          </div>
        )}
      </div>
    </section>
  )
}
