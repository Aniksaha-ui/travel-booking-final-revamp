/** Tailwind classes per badge tone and the status → tone lookup. */
export const BADGE_TONES = {
  neutral: 'bg-slate-100 text-slate-600',
  primary: 'bg-primary-50 text-primary-700',
  info: 'bg-sky-50 text-sky-700',
  success: 'bg-emerald-50 text-emerald-600',
  warning: 'bg-amber-50 text-amber-600',
  danger: 'bg-rose-50 text-rose-600',
  violet: 'bg-violet-50 text-violet-600',
}

const STATUS_TONE_MAP = {
  active: 'success',
  approved: 'success',
  completed: 'success',
  confirmed: 'success',
  disbursed: 'success',
  paid: 'success',
  success: 'success',
  published: 'success',
  pending: 'warning',
  processing: 'warning',
  review: 'warning',
  'in review': 'warning',
  scheduled: 'info',
  upcoming: 'info',
  draft: 'neutral',
  inactive: 'danger',
  'de-active': 'danger',
  cancelled: 'danger',
  canceled: 'danger',
  rejected: 'danger',
  failed: 'danger',
  refunded: 'violet',
}

export const getStatusTone = (status) =>
  STATUS_TONE_MAP[
    String(status ?? '')
      .trim()
      .toLowerCase()
  ] ?? 'neutral'
