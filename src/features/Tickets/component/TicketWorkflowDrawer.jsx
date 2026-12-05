import {
  ExternalLink,
  FileText,
  MessageSquareText,
  Paperclip,
  RefreshCcw,
  ShieldCheck,
  Ticket,
  XCircle,
} from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../../components/ui/Button'
import { buttonClassName } from '../../../components/ui/buttonStyles'
import { OutlinedField } from '../../../components/ui/OutlinedField'
import { DrawerSection, RecordDrawer } from '../../../components/ui/RecordDrawer'
import { TicketStatusBadge } from './TicketStatusBadge.jsx'

/** Ticket record with resolution notes and the workflow transitions for its current stage. */
export function TicketWorkflowDrawer({ isMutating, onApprove, onClose, onDecline, onMove, ticket }) {
  const [remarks, setRemarks] = useState(ticket?.resolvedRemarks || '')

  if (!ticket) {
    return null
  }

  const isPendingApproval = ticket.workflowKey === 'pendingApproval'
  const isProcessing = ticket.workflowKey === 'processing'
  const isTerminal = ticket.workflowKey === 'closed' || ticket.workflowKey === 'declined'

  return (
    <RecordDrawer
      open
      onClose={onClose}
      eyebrow="Support ticket"
      title={ticket.title}
      badge={<TicketStatusBadge ticket={ticket} />}
      recordId={`#${ticket.id}`}
      width="3xl"
      hero={{
        icon: Ticket,
        tone: isTerminal ? 'slate' : isProcessing ? 'primary' : 'amber',
        overline: 'Raised by',
        value: ticket.customerName,
        valueClassName: 'text-2xl sm:text-2xl',
        meta: ticket.remarks,
        stats: [
          { label: 'Created', value: ticket.createdAtLabel },
          { label: 'Last updated', value: ticket.updatedAtLabel },
          { label: 'Resolution', value: ticket.resolvedStatusLabel },
          { label: 'Resolved by', value: ticket.resolvedByName },
        ],
      }}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          {isPendingApproval ? (
            <>
              <Button
                variant="danger-outline"
                icon={XCircle}
                disabled={isMutating}
                onClick={() => onDecline(ticket, remarks)}
              >
                Decline issue
              </Button>
              <Button variant="success" icon={ShieldCheck} disabled={isMutating} onClick={() => onApprove(ticket)}>
                Accept and move to board
              </Button>
            </>
          ) : null}
          {isProcessing ? (
            <>
              <Button
                variant="danger-outline"
                icon={XCircle}
                disabled={isMutating}
                onClick={() => onMove(ticket, 'declined', remarks)}
              >
                Move to declined
              </Button>
              <Button
                variant="success"
                icon={ShieldCheck}
                disabled={isMutating}
                onClick={() => onMove(ticket, 'closed', remarks)}
              >
                Mark as closed
              </Button>
            </>
          ) : null}
          {isTerminal ? (
            <Button icon={RefreshCcw} disabled={isMutating} onClick={() => onMove(ticket, 'processing', remarks)}>
              Reopen to processing
            </Button>
          ) : null}
        </>
      }
    >
      <DrawerSection title="Description" icon={FileText}>
        <div className="whitespace-pre-wrap rounded-xl border border-slate-200 bg-white p-4 text-sm leading-7 text-slate-700 shadow-sm sm:p-5">
          {ticket.description || 'No description provided.'}
        </div>
      </DrawerSection>

      {ticket.attachmentUrl ? (
        <DrawerSection title="Attachment" icon={Paperclip}>
          <a
            className={buttonClassName({ variant: 'secondary', size: 'sm' })}
            href={ticket.attachmentUrl}
            rel="noreferrer"
            target="_blank"
          >
            View attached file
            <ExternalLink className="h-4 w-4" />
          </a>
        </DrawerSection>
      ) : null}

      <DrawerSection
        title="Resolution notes"
        icon={MessageSquareText}
        description="Saved with the next status change to keep a clean audit trail."
      >
        <OutlinedField label="Notes">
          <textarea
            className="min-h-[140px] w-full resize-y border-0 bg-transparent p-0 text-sm text-slate-800 outline-none placeholder:text-slate-400"
            onChange={(event) => setRemarks(event.target.value)}
            placeholder="Add closure or decline notes for this ticket."
            value={remarks}
          />
        </OutlinedField>
      </DrawerSection>
    </RecordDrawer>
  )
}
