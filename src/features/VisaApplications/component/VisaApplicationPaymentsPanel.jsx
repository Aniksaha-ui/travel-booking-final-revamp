import { VISA_APPLICATIONS_EMPTY_STATE } from '../constants/visaApplications.constants'
import { VisaPaymentStatusBadge } from './StatusBadge.jsx'

export function VisaApplicationPaymentsPanel({ payments }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <header className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Payments</h2>
          <p className="mt-2 text-sm text-slate-500">
            Track the payment trail tied to this visa case, including method, reference, and settlement state.
          </p>
        </div>

        <span className="inline-flex items-center self-start rounded-full border border-slate-300 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700">
          {payments.length} records
        </span>
      </header>

      <div className="overflow-x-auto p-5">
        <table className="w-full min-w-[560px] border-collapse overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
          <thead>
            <tr className="bg-white text-left text-[11px] font-bold uppercase tracking-[0.08em] text-slate-500">
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Method</th>
              <th className="px-4 py-3">Reference</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Date</th>
            </tr>
          </thead>
          <tbody>
            {payments.length ? (
              payments.map((payment) => (
                <tr
                  key={payment.id}
                  className="border-t border-slate-200 text-sm text-slate-700 transition hover:bg-slate-50"
                >
                  <td className="px-4 py-4 font-semibold text-slate-900">{payment.amountLabel}</td>
                  <td className="px-4 py-4">{payment.methodLabel}</td>
                  <td className="px-4 py-4">{payment.referenceLabel}</td>
                  <td className="px-4 py-4">
                    <VisaPaymentStatusBadge status={payment.statusLabel} />
                  </td>
                  <td className="px-4 py-4">{payment.createdAtLabel}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-500">
                  {VISA_APPLICATIONS_EMPTY_STATE.noPayments}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
