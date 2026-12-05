import { Download, FileSpreadsheet, Printer, ReceiptText } from 'lucide-react'
import { useRef, useState } from 'react'
import { useToast } from '../../../components/common/Toaster'
import { Alert } from '../../../components/ui/Alert'
import { Button } from '../../../components/ui/Button'
import { Drawer } from '../../../components/ui/Drawer'
import { Loader } from '../../../components/ui/Loader'
import {
  buildAsideDetails,
  buildCsvRows,
  buildLedgerMeta,
  buildLineItem,
  buildOverview,
  buildPaymentChannels,
  buildTypeSections,
  downloadCsvFile,
  isMeaningfulValue,
  resolveInvoiceStatusStyle,
  resolveInvoiceTypeKey,
  ZERO_CURRENCY,
} from '../utils/bookingInvoice'
import { exportElementToPdf } from '../utils/invoicePdf'

// The invoice sheet sticks to the hex-defined palette (slate / primary) so the
// PDF export can render every color.
// Shown in the header band, so they are not repeated in "Invoice details".
const HEADER_BAND_LABELS = new Set(['Customer', 'Email', 'Phone', 'Payment Method', 'Reference'])
const HIGHLIGHT_COLUMNS = { 1: 'sm:grid-cols-1', 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-3', 4: 'sm:grid-cols-4' }

function StatusPill({ style, children }) {
  return (
    <span
      className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.06em]"
      style={style}
    >
      {children}
    </span>
  )
}

function SheetLabel({ children }) {
  return <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">{children}</p>
}

function SheetSection({ title, children }) {
  return (
    <section className="border-t border-slate-200 px-6 py-6 sm:px-8">
      <h4 className="mb-4 text-sm font-semibold text-slate-900">{title}</h4>
      {children}
    </section>
  )
}

function KeyValueGrid({ items }) {
  return (
    <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
      {items.map((item) => (
        <div key={item.label} className="min-w-0 border-b border-slate-100 pb-3">
          <dt className="text-xs font-medium text-slate-500">{item.label}</dt>
          <dd className="mt-1 break-words text-sm font-semibold text-slate-900">{item.value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Printable booking invoice in a side drawer, with PDF, print and CSV export. */
export function BookingInvoiceDrawer({ booking, error, invoice, isLoading, onClose }) {
  const toast = useToast()
  const documentRef = useRef(null)
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false)
  const orderDateLabel = booking?.bookingDateLabel ?? invoice.createdAtLabel ?? '-'
  const typeKey = resolveInvoiceTypeKey(booking, invoice)
  const statusPillStyle = resolveInvoiceStatusStyle(invoice.bookingStatusToneClassName)
  const overview = buildOverview(booking, invoice, typeKey)
  const sections = buildTypeSections(booking, invoice, typeKey)
  const lineItem = buildLineItem(booking, invoice, typeKey)
  const ledgerMeta = buildLedgerMeta(invoice, typeKey)
  const asideDetails = buildAsideDetails(booking, invoice, orderDateLabel, typeKey)
  const paymentChannels = buildPaymentChannels(invoice)
  // The total is presented once, in the charge breakdown that closes the sheet.
  const highlights = overview.highlights.filter((item) => item.label !== 'Total')
  const detailSections = sections
    .map((section) => ({ ...section, items: section.items.filter((item) => item.label !== 'Total Amount') }))
    .filter((section) => section.items.length)
  // "Invoice details" only lists what is not already shown above it.
  const shownAbove = new Set(
    [...highlights, ...detailSections.flatMap((section) => section.items)].map((item) => `${item.label}|${item.value}`),
  )
  const invoiceDetails = asideDetails.filter(
    (item) => !HEADER_BAND_LABELS.has(item.label) && !shownAbove.has(`${item.label}|${item.value}`),
  )
  const invoiceNumber = invoice.bookingIdLabel || booking?.bookingIdLabel || 'Invoice'
  const fileStem = `invoice_${invoice.bookingId || booking?.id || 'booking'}_${typeKey}`
  const isBusy = isLoading || Boolean(error) || isDownloadingPdf

  const handlePdfDownload = async () => {
    if (isBusy) return

    if (!documentRef.current) {
      toast.error('Invoice document is not ready for PDF export.')
      return
    }

    try {
      setIsDownloadingPdf(true)
      await exportElementToPdf(documentRef.current, `${fileStem}.pdf`)
    } catch (downloadError) {
      toast.error(downloadError.message || 'Unable to download booking invoice PDF.')
    } finally {
      setIsDownloadingPdf(false)
    }
  }

  const handleCsvDownload = () => {
    if (isBusy) return

    const rows = buildCsvRows({ asideDetails, invoice, ledgerMeta, lineItem, overview, paymentChannels, sections })
    downloadCsvFile(rows, `${fileStem}.csv`)
  }

  return (
    <Drawer
      open
      onClose={onClose}
      eyebrow={overview.eyebrow}
      title={invoiceNumber}
      subtitle={
        <div className="flex flex-wrap items-center gap-2">
          {invoice.bookingStatusLabel ? (
            <StatusPill style={statusPillStyle}>{invoice.bookingStatusLabel}</StatusPill>
          ) : null}
          <span>{orderDateLabel}</span>
        </div>
      }
      width="5xl"
      noPadding
      contentClassName="overflow-y-auto bg-slate-100"
      footer={
        <>
          <Button variant="secondary" icon={FileSpreadsheet} disabled={isBusy} onClick={handleCsvDownload}>
            <span className="hidden sm:inline">Download</span> CSV
          </Button>
          <Button variant="secondary" icon={Printer} disabled={isBusy} onClick={() => window.print()}>
            Print
          </Button>
          <Button
            icon={Download}
            loading={isDownloadingPdf}
            disabled={isLoading || Boolean(error)}
            onClick={handlePdfDownload}
          >
            {isDownloadingPdf ? 'Preparing PDF...' : 'Download PDF'}
          </Button>
        </>
      }
    >
      {isLoading ? (
        <div className="flex min-h-[24rem] flex-col items-center justify-center gap-3 text-slate-500">
          <Loader size="md" />
          <p className="text-sm font-medium">Loading booking invoice...</p>
        </div>
      ) : error ? (
        <div className="p-4 sm:p-6">
          <Alert>{error}</Alert>
        </div>
      ) : (
        <div className="p-3 sm:p-6">
          <article
            ref={documentRef}
            className="invoice-document mx-auto max-w-4xl overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-800 shadow-sm"
          >
            <header className="flex flex-col gap-6 px-6 py-7 sm:flex-row sm:items-start sm:justify-between sm:px-8">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-primary-700">
                  <ReceiptText className="h-4 w-4" />
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em]">{overview.eyebrow}</p>
                </div>
                <h3 className="mt-3 break-words text-2xl font-bold tracking-tight text-slate-900">{overview.title}</h3>
                <p className="mt-1.5 max-w-xl text-sm leading-6 text-slate-500">{overview.subtitle}</p>
              </div>
              <div className="shrink-0 sm:text-right">
                <p className="text-3xl font-bold uppercase tracking-[0.08em] text-slate-900">Invoice</p>
                <p className="mt-1 text-sm font-semibold text-primary-700">{invoiceNumber}</p>
                <p className="mt-0.5 text-xs text-slate-500">Issued {orderDateLabel}</p>
                {invoice.bookingStatusLabel ? (
                  <div className="mt-3">
                    <StatusPill style={statusPillStyle}>{invoice.bookingStatusLabel}</StatusPill>
                  </div>
                ) : null}
              </div>
            </header>

            <section className="grid gap-6 border-t border-slate-200 bg-slate-50 px-6 py-6 sm:grid-cols-2 sm:px-8">
              <div className="min-w-0">
                <SheetLabel>Billed to</SheetLabel>
                <p className="mt-2 text-base font-semibold text-slate-900">{invoice.userName || '—'}</p>
                {invoice.userEmail ? (
                  <p className="mt-0.5 break-words text-sm text-slate-600">{invoice.userEmail}</p>
                ) : null}
                {invoice.userPhone ? <p className="mt-0.5 text-sm text-slate-600">{invoice.userPhone}</p> : null}
              </div>
              <div className="min-w-0 sm:text-right">
                <SheetLabel>Payment</SheetLabel>
                <p className="mt-2 text-base font-semibold text-slate-900">
                  {isMeaningfulValue(invoice.paymentMethodLabel) ? invoice.paymentMethodLabel : 'Not recorded'}
                </p>
                {isMeaningfulValue(invoice.transactionReference) ? (
                  <p className="mt-0.5 break-words text-sm text-slate-600">Ref. {invoice.transactionReference}</p>
                ) : null}
              </div>
            </section>

            {highlights.length ? (
              <section
                className={`grid border-t border-slate-200 ${
                  highlights.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
                } ${HIGHLIGHT_COLUMNS[highlights.length] ?? 'sm:grid-cols-4'}`}
              >
                {highlights.map((item, index) => (
                  <div
                    key={item.label}
                    className={[
                      'min-w-0 border-slate-200 px-6 py-4 sm:px-8',
                      index % 2 ? 'border-l' : '',
                      index > 1 ? 'border-t sm:border-t-0' : '',
                      index > 0 ? 'sm:border-l' : '',
                    ].join(' ')}
                  >
                    <SheetLabel>{item.label}</SheetLabel>
                    <p className="mt-1 break-words text-sm font-semibold text-slate-900">{item.value}</p>
                  </div>
                ))}
              </section>
            ) : null}

            {detailSections.map((section) => (
              <SheetSection key={section.title} title={section.title}>
                <KeyValueGrid items={section.items} />
              </SheetSection>
            ))}

            {invoiceDetails.length ? (
              <SheetSection title="Invoice details">
                <KeyValueGrid items={invoiceDetails} />
              </SheetSection>
            ) : null}

            <SheetSection title="Payment ledger">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[30rem] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                      <th className="pb-2.5 pr-4 font-semibold">Reference</th>
                      <th className="pb-2.5 pr-4 font-semibold">{ledgerMeta.label}</th>
                      <th className="pb-2.5 pr-4 font-semibold">Payment</th>
                      <th className="pb-2.5 text-right font-semibold">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="py-3 pr-4 font-semibold text-slate-900">{invoice.transactionReference}</td>
                      <td className="py-3 pr-4 text-slate-600">{ledgerMeta.value}</td>
                      <td className="py-3 pr-4 text-slate-600">{invoice.paymentMethodLabel}</td>
                      <td className="py-3 text-right font-semibold tabular-nums text-slate-900">
                        {invoice.totalPaymentAmountLabel}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </SheetSection>

            {paymentChannels.length ? (
              <SheetSection title="Payment channels">
                <KeyValueGrid items={paymentChannels} />
              </SheetSection>
            ) : null}

            <section className="border-t border-slate-200 px-6 py-6 sm:px-8">
              <h4 className="mb-4 text-sm font-semibold text-slate-900">Charge breakdown</h4>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[34rem] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                      <th className="pb-2.5 pr-4 font-semibold">Description</th>
                      <th className="pb-2.5 pr-4 text-right font-semibold">Qty</th>
                      <th className="pb-2.5 pr-4 text-right font-semibold">Unit price</th>
                      <th className="pb-2.5 text-right font-semibold">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-slate-100 align-top">
                      <td className="py-4 pr-4">
                        <p className="font-semibold text-slate-900">{lineItem.description}</p>
                        <p className="mt-0.5 text-xs font-medium text-primary-700">{lineItem.typeLabel}</p>
                        {lineItem.noteLines.map((noteLine) => (
                          <p key={noteLine} className="mt-1 text-xs leading-5 text-slate-500">
                            {noteLine}
                          </p>
                        ))}
                      </td>
                      <td className="py-4 pr-4 text-right tabular-nums">{lineItem.quantityLabel}</td>
                      <td className="py-4 pr-4 text-right tabular-nums">{lineItem.unitPriceLabel}</td>
                      <td className="py-4 text-right font-semibold tabular-nums text-slate-900">
                        {lineItem.totalLabel}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <dl className="ml-auto mt-4 w-full max-w-xs space-y-2 text-sm">
                <div className="flex items-center justify-between gap-4 text-slate-600">
                  <dt>Subtotal</dt>
                  <dd className="tabular-nums">{invoice.totalPaymentAmountLabel}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 text-slate-600">
                  <dt>Tax</dt>
                  <dd className="tabular-nums">{ZERO_CURRENCY}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 border-t border-slate-200 pt-3 text-base font-bold text-slate-900">
                  <dt>Total</dt>
                  <dd className="tabular-nums text-primary-700">{invoice.totalPaymentAmountLabel}</dd>
                </div>
              </dl>
            </section>

            <footer className="border-t border-slate-200 bg-slate-50 px-6 py-4 text-center text-xs text-slate-500 sm:px-8">
              This invoice was generated from the booking record {invoiceNumber}. Keep it for your travel and payment
              reference.
            </footer>
          </article>
        </div>
      )}
    </Drawer>
  )
}
