import { CreditCard, ReceiptText, ShieldCheck, UserRound } from 'lucide-react'
import { RecordDrawer } from '../../../components/ui/RecordDrawer'

function TonePill({ className, children }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.06em] ${className}`}
    >
      {children}
    </span>
  )
}

/** Side drawer with the full gateway, customer and settlement record of a transaction. */
export function TransactionDetailsDrawer({ onClose, transaction }) {
  return (
    <RecordDrawer
      open={Boolean(transaction)}
      onClose={onClose}
      eyebrow="Transaction details"
      title={transaction?.transactionIdLabel ?? 'Transaction'}
      badge={
        transaction ? (
          <TonePill className={transaction.paymentMethodToneClassName}>{transaction.paymentMethodLabel}</TonePill>
        ) : null
      }
      subtitle={transaction?.transactionDateTimeLabel}
      hero={
        transaction
          ? {
              icon: ReceiptText,
              overline: 'Transaction amount',
              value: transaction.amountLabel,
              valueClassName: 'tabular-nums text-primary-700',
              meta: `${transaction.customerName} · ${transaction.purposeLabel}`,
              stats: [
                {
                  label: 'Settled amount',
                  value: transaction.settledAmountLabel,
                  valueClassName: 'text-emerald-700',
                },
                {
                  label: 'Customer paid',
                  value: transaction.customerPaidAmountLabel,
                  valueClassName: 'text-cyan-700',
                },
                {
                  label: 'Settlement',
                  value: (
                    <TonePill className={transaction.settlementStatusToneClassName}>
                      {transaction.settlementStatusLabel}
                    </TonePill>
                  ),
                },
              ],
            }
          : undefined
      }
      details={
        transaction
          ? [
              { label: 'Date', value: transaction.transactionDateTimeLabel },
              { label: 'Transaction ID', value: transaction.transactionIdLabel },
              { label: 'Payment ID', value: transaction.paymentIdLabel },
              { label: 'Booking ID', value: transaction.bookingIdLabel },
              { label: 'Reference', value: transaction.transactionReference },
              { label: 'Purpose', value: transaction.purposeLabel },
            ]
          : []
      }
      sections={
        transaction
          ? [
              {
                title: 'Customer',
                icon: UserRound,
                items: [
                  { label: 'Customer name', value: transaction.customerName },
                  { label: 'Customer email', value: transaction.customerEmail },
                ],
              },
              {
                title: 'Bank & card',
                icon: CreditCard,
                items: [
                  { label: 'Bank transaction ID', value: transaction.bankTransactionId },
                  { label: 'Bank approval ID', value: transaction.bankApprovalId },
                  { label: 'Card type', value: transaction.cardType },
                  { label: 'Card brand', value: transaction.cardBrand },
                ],
              },
              {
                title: 'Risk & settlement',
                icon: ShieldCheck,
                items: [
                  { label: 'Risk title', value: transaction.riskTitle },
                  { label: 'Settlement status', value: transaction.settlementStatusLabel },
                  { label: 'Settled amount', value: transaction.settledAmountLabel },
                  { label: 'Customer paid amount', value: transaction.customerPaidAmountLabel },
                ],
              },
            ]
          : []
      }
    />
  )
}
