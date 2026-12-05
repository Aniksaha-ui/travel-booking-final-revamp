import { History, Landmark } from 'lucide-react'
import { DrawerTable } from '../../../components/ui/DrawerTable'
import { DrawerSection, RecordDrawer } from '../../../components/ui/RecordDrawer'

const historyColumns = [
  {
    key: 'account',
    label: 'User account no',
    primary: true,
    render: (row) => <span className="font-medium text-slate-900">{row.userAccountNumber}</span>,
  },
  { key: 'gateway', label: 'Gateway', render: (row) => row.gatewayLabel },
  {
    key: 'amount',
    label: 'Amount',
    align: 'right',
    render: (row) => <span className="font-semibold tabular-nums text-slate-900">{row.amountLabel}</span>,
  },
  { key: 'reference', label: 'Reference', render: (row) => row.transactionReference },
  { key: 'purpose', label: 'Purpose', render: (row) => row.purposeLabel },
  { key: 'date', label: 'Transaction date', render: (row) => row.transactionDateLabel },
]

/** Ledger of transactions behind one account-balance type. */
export function AccountHistoryDrawer({ error, isLoading, onClose, rows, summary, typeLabel }) {
  return (
    <RecordDrawer
      open
      onClose={onClose}
      eyebrow="Account history"
      title={typeLabel || 'Account type'}
      subtitle="Customer account numbers, references and purposes for this balance type."
      isLoading={isLoading}
      loadingText="Loading account history..."
      error={error}
      width="5xl"
      hero={{
        icon: Landmark,
        overline: 'Captured amount',
        value: summary.totalAmountLabel,
        valueClassName: 'tabular-nums text-primary-700',
        meta: `Latest transaction: ${summary.latestTransactionLabel}`,
        stats: [
          { label: 'Transactions', value: summary.totalTransactionsLabel },
          { label: 'Unique accounts', value: summary.uniqueAccountsLabel },
        ],
      }}
    >
      <DrawerSection
        title="Account ledger"
        icon={History}
        action={<span className="text-xs font-medium text-slate-500">{rows.length} rows</span>}
      >
        <DrawerTable
          columns={historyColumns}
          rows={rows}
          minWidth={760}
          emptyMessage="No account history found for this type."
        />
      </DrawerSection>
    </RecordDrawer>
  )
}
