import { MessageSquareText, Star } from 'lucide-react'
import { useCallback } from 'react'
import { useParams } from 'react-router-dom'
import AdminDataTable from '../../../components/ui/AdminDataTable'
import { PageContainer, PageHeader } from '../../../components/ui'
import { APP_ROUTES } from '../../../constants/routes'
import { useGuideCollection } from '../hooks/useGuideCollection'
import { getPackageFeedback } from '../service/guidePackagesService'

export default function GuidePackageFeedbackPage() {
  const { id } = useParams()
  const isVisa = id === 'visa'
  const load = useCallback((options) => getPackageFeedback(isVisa ? undefined : id, options), [id, isVisa])
  const state = useGuideCollection(load, 'Unable to load package feedback.')

  const columns = [
    { id: 'serial', label: 'SL', width: '72px', render: (_, index) => (state.pagination.from || 1) + index },
    {
      id: 'feedback',
      label: 'Traveller Feedback',
      width: '66%',
      render: (row) => <p className="max-w-xl leading-6 text-slate-800">{row.feedback || 'No comment provided.'}</p>,
    },
    {
      id: 'rating',
      label: 'Rating',
      width: '160px',
      render: (row) => (
        <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
          <Star size={15} fill="currentColor" />
          {Number(row.rating)}/5
        </span>
      ),
    },
  ]

  return (
    <PageContainer>
      <PageHeader
        icon={MessageSquareText}
        eyebrow="Guide workspace"
        title={isVisa ? 'Visa Feedback' : 'Package Feedback'}
        description={`Read traveller ratings and feedback for ${isVisa ? 'the visas you processed' : 'this assigned package'}.`}
        backTo={APP_ROUTES.guidePackages}
        backLabel="Assigned packages"
      />

      <AdminDataTable
        columns={columns}
        data={state.items}
        emptyMessage="No traveller feedback has been submitted yet."
        isLoading={state.isLoading}
        onPageChange={state.setPage}
        onSearchChange={(value) => {
          state.setPage(1)
          state.setSearch(value)
        }}
        pagination={state.pagination}
        search={state.search}
        searchPlaceholder="Search feedback"
        resultLabel={`${state.pagination.total || state.items.length} feedback entries`}
      />
    </PageContainer>
  )
}
