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
// Shown in the header and billed-to band, so they are not repeated in the detail grid.
const HEADER_BAND_LABELS = new Set([
  'Booking ID',
  'Booking Type',
  'Customer',
  'Email',
  'Order Date',
  'Payment Method',
  'Phone',
  'Reference',
  'Status',
])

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
  return <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">{children}</p>
}

function SheetSection({ title, children, className = '' }) {
  return (
    <section className={`invoice-section border-t border-slate-200 px-5 py-4 sm:px-7 ${className}`}>
      <h4 className="mb-3 text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">{title}</h4>
      {children}
    </section>
  )
}

function KeyValueGrid({ items, columnsClassName = 'grid-cols-2 sm:grid-cols-3' }) {
  return (
    <dl className={`invoice-kv-grid grid gap-x-5 gap-y-2.5 ${columnsClassName}`}>
      {items.map((item) => (
        <div key={item.label} className="min-w-0 border-b border-slate-100 pb-2">
          <dt className="text-[11px] font-medium text-slate-500">{item.label}</dt>
          <dd className="mt-0.5 break-words text-[13px] font-semibold leading-5 text-slate-900">{item.value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Single-page printable booking invoice in a side drawer, with PDF, print and CSV export. */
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

  // Deduplicate details across sections so every detail appears once, before the total.
  const seenKeys = new Set()
  const primarySections = sections
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => {
        if (item.label === 'Total Amount' || item.label === 'Total') return false
        const key = `${item.label.toLowerCase()}|${String(item.value).toLowerCase()}`
        if (seenKeys.has(key)) return false
        seenKeys.add(key)
        return true
      }),
    }))
    .filter((section) => section.items.length)

  const extraInvoiceDetails = asideDetails.filter((item) => {
    if (HEADER_BAND_LABELS.has(item.label)) return false
    const key = `${item.label.toLowerCase()}|${String(item.value).toLowerCase()}`
    if (seenKeys.has(key)) return false
    seenKeys.add(key)
    return true
  })

  // Payment details shown before total (reference, context, payment channels) without duplicating total.
  const paymentDetailItems = [
    ...(isMeaningfulValue(invoice.transactionReference)
      ? [{ label: 'Transaction Ref', value: invoice.transactionReference }]
      : []),
    ...(isMeaningfulValue(ledgerMeta.value) &&
    !seenKeys.has(`${ledgerMeta.label.toLowerCase()}|${String(ledgerMeta.value).toLowerCase()}`)
      ? [{ label: ledgerMeta.label, value: ledgerMeta.value }]
      : []),
    ...paymentChannels,
  ]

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
            className="invoice-document mx-auto max-w-[794px] overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-800 shadow-sm"
          >
            <header className="invoice-header flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-start sm:justify-between sm:px-7">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-primary-700">
                  <ReceiptText className="h-4 w-4 shrink-0" />
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em]">{overview.eyebrow}</p>
                </div>
                <h3 className="mt-2 break-words text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  {overview.title}
                </h3>
                <p className="mt-1 max-w-xl text-xs leading-5 text-slate-500 sm:text-sm">{overview.subtitle}</p>
              </div>
              <div className="invoice-header-meta shrink-0 sm:text-right">
                <p className="text-2xl font-bold uppercase tracking-[0.08em] text-slate-900">Invoice</p>
                <p className="mt-0.5 text-sm font-semibold text-primary-700">{invoiceNumber}</p>
                <p className="mt-0.5 text-xs text-slate-500">Issued {orderDateLabel}</p>
                {invoice.bookingStatusLabel ? (
                  <div className="mt-2">
                    <StatusPill style={statusPillStyle}>{invoice.bookingStatusLabel}</StatusPill>
                  </div>
                ) : null}
              </div>
            </header>

            <section className="invoice-meta-band grid gap-4 border-t border-slate-200 bg-slate-50 px-5 py-4 sm:grid-cols-2 sm:px-7">
              <div className="min-w-0">
                <SheetLabel>Billed to</SheetLabel>
                <p className="mt-1.5 text-sm font-semibold text-slate-900">{invoice.userName || '—'}</p>
                {isMeaningfulValue(invoice.userEmail) ? (
                  <p className="mt-0.5 break-words text-xs text-slate-600">{invoice.userEmail}</p>
                ) : null}
                {isMeaningfulValue(invoice.userPhone) ? (
                  <p className="mt-0.5 text-xs text-slate-600">{invoice.userPhone}</p>
                ) : null}
              </div>
              <div className="invoice-meta-payment min-w-0 sm:text-right">
                <SheetLabel>Payment & booking info</SheetLabel>
                <p className="mt-1.5 text-sm font-semibold text-slate-900">
                  {isMeaningfulValue(invoice.paymentMethodLabel) ? invoice.paymentMethodLabel : 'Not recorded'}
                </p>
                <p className="mt-0.5 text-xs text-slate-600">
                  {invoice.bookingTypeLabel}
                  {isMeaningfulValue(invoice.transactionReference) ? ` · Ref. ${invoice.transactionReference}` : ''}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">Order date: {orderDateLabel}</p>
              </div>
            </section>

            {/* All booking & payment details appear cleanly on one page BEFORE the charge breakdown and total. */}
            {primarySections.map((section) => (
              <SheetSection key={section.title} title={section.title}>
                <KeyValueGrid items={section.items} />
              </SheetSection>
            ))}

            {extraInvoiceDetails.length ? (
              <SheetSection title="Additional details">
                <KeyValueGrid items={extraInvoiceDetails} />
              </SheetSection>
            ) : null}

            {paymentDetailItems.length ? (
              <SheetSection title="Payment details">
                <KeyValueGrid
                  items={paymentDetailItems}
                  columnsClassName={
                    paymentDetailItems.length === 1
                      ? 'grid-cols-1'
                      : paymentDetailItems.length === 2
                        ? 'grid-cols-2'
                        : 'grid-cols-2 sm:grid-cols-3'
                  }
                />
              </SheetSection>
            ) : null}

            <section className="invoice-charge-section border-t border-slate-200 px-5 py-4 sm:px-7">
              <h4 className="mb-3 text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">Charge breakdown</h4>

              {/* Desktop / tablet / PDF / print table */}
              <div className="invoice-charge-table hidden sm:block">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                      <th className="pb-2 pr-4 font-semibold">Description</th>
                      <th className="w-24 pb-2 pr-4 text-right font-semibold">Qty</th>
                      <th className="w-32 pb-2 pr-4 text-right font-semibold">Unit price</th>
                      <th className="w-32 pb-2 text-right font-semibold">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-slate-100 align-top">
                      <td className="py-3 pr-4">
                        <p className="font-semibold text-slate-900">{lineItem.description}</p>
                        <p className="mt-0.5 text-xs font-medium text-primary-700">{lineItem.typeLabel}</p>
                        {lineItem.noteLines.map((noteLine) => (
                          <p key={noteLine} className="mt-0.5 text-xs leading-4 text-slate-500">
                            {noteLine}
                          </p>
                        ))}
                      </td>
                      <td className="py-3 pr-4 text-right tabular-nums text-slate-700">{lineItem.quantityLabel}</td>
                      <td className="py-3 pr-4 text-right tabular-nums text-slate-700">{lineItem.unitPriceLabel}</td>
                      <td className="py-3 text-right font-semibold tabular-nums text-slate-900">
                        {lineItem.totalLabel}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Mobile card layout so phones never clip or require awkward horizontal scrolling */}
              <div className="invoice-charge-mobile rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 sm:hidden">
                <p className="text-sm font-semibold text-slate-900">{lineItem.description}</p>
                <p className="mt-0.5 text-xs font-medium text-primary-700">{lineItem.typeLabel}</p>
                {lineItem.noteLines.map((noteLine) => (
                  <p key={noteLine} className="mt-1 text-xs leading-4 text-slate-500">
                    {noteLine}
                  </p>
                ))}
                <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-200 pt-2.5 text-xs">
                  <div className="min-w-0">
                    <dt className="text-slate-500">Qty</dt>
                    <dd className="mt-0.5 font-semibold tabular-nums text-slate-800">{lineItem.quantityLabel}</dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-slate-500">Unit price</dt>
                    <dd className="mt-0.5 break-words font-semibold tabular-nums text-slate-800">
                      {lineItem.unitPriceLabel}
                    </dd>
                  </div>
                  <div className="min-w-0 text-right">
                    <dt className="text-slate-500">Amount</dt>
                    <dd className="mt-0.5 break-words font-semibold tabular-nums text-slate-900">
                      {lineItem.totalLabel}
                    </dd>
                  </div>
                </dl>
              </div>

              <dl className="ml-auto mt-3.5 w-full max-w-[16rem] space-y-1.5 text-sm">
                <div className="flex items-center justify-between gap-4 text-slate-600">
                  <dt>Subtotal</dt>
                  <dd className="tabular-nums">{invoice.totalPaymentAmountLabel}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 text-slate-600">
                  <dt>Tax</dt>
                  <dd className="tabular-nums">{ZERO_CURRENCY}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 border-t border-slate-200 pt-2.5 text-base font-bold text-slate-900">
                  <dt>Total</dt>
                  <dd className="tabular-nums text-primary-700">{invoice.totalPaymentAmountLabel}</dd>
                </div>
              </dl>
            </section>

            <footer className="border-t border-slate-200 bg-slate-50 px-5 py-3 text-center text-[11px] text-slate-500 sm:px-7">
              This invoice was generated from booking record {invoiceNumber}. Keep it for your travel and payment
              reference.
            </footer>
          </article>
        </div>
      )}
    </Drawer>
  )
}
