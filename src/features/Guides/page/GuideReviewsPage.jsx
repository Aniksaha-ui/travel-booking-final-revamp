import { MessageSquareText, Star } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useToast } from '../../../components/common/Toaster'
import ResourceCrudPage from '../../../components/crud/ResourceCrudPage'
import { APP_ROUTES } from '../../../constants/routes'
import useResourceCrud from '../../../hooks/useResourceCrud'
import { fetchGuideAssignments, guideReviewsApi } from '../service/guidesService'

const reviewColumns = [
  {
    id: 'guide_name',
    label: 'Guide',
    width: '180px',
    render: (row) => <span className="font-semibold text-slate-900">{row.guide_name}</span>,
  },
  {
    id: 'package_name',
    label: 'Package',
    width: '200px',
    render: (row) => row.package_name || (row.visa_application_id ? 'Visa processing' : 'Deleted package'),
  },
  {
    id: 'rating',
    label: 'Rating',
    width: '100px',
    render: (row) => (
      <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
        <Star size={15} fill="currentColor" />
        {Number(row.rating)}/5
      </span>
    ),
  },
  {
    id: 'feedback',
    label: 'Feedback',
    width: '340px',
    className: 'whitespace-pre-line',
    render: (row) => row.feedback || 'No comment provided.',
  },
  { id: 'customer_name', label: 'Reviewed by', width: '150px', render: (row) => row.customer_name || 'Added by admin' },
  {
    id: 'created_at',
    label: 'Added',
    width: '120px',
    render: (row) => row.created_at?.slice(0, 10) || '—',
  },
]

export default function GuideReviewsPage() {
  const toast = useToast()
  const apiState = useResourceCrud({ api: guideReviewsApi, resourceName: 'Guide review' })
  const [assignments, setAssignments] = useState([])

  useEffect(() => {
    fetchGuideAssignments()
      .then(setAssignments)
      .catch((error) => toast.error(error.message || 'Unable to load guide assignments.'))
  }, [toast])

  const fields = useMemo(
    () => [
      {
        name: 'guide_package_id',
        label: 'Guide and package',
        type: 'select',
        rules: { required: 'Select the guide and package.' },
        options: assignments.map((item) => ({ value: item.id, label: `${item.guide_name} — ${item.package_name}` })),
      },
      {
        name: 'rating',
        label: 'Rating',
        type: 'select',
        rules: { required: 'Select a rating.' },
        options: [5, 4, 3, 2, 1].map((value) => ({ value, label: `${value} / 5` })),
      },
      {
        name: 'feedback',
        label: 'Traveller feedback',
        type: 'textarea',
        placeholder: 'What the traveller said about this guide',
        rules: {
          validate: (value) => Boolean(value.trim()) || 'Enter the feedback.',
          maxLength: { value: 1000, message: 'Keep the feedback under 1000 characters.' },
        },
      },
    ],
    [assignments],
  )

  return (
    <ResourceCrudPage
      apiState={apiState}
      backLabel="Back to guides"
      backTo={APP_ROUTES.guides}
      canEdit={false}
      columns={reviewColumns}
      fields={fields}
      icon={MessageSquareText}
      newButtonLabel="Add Review"
      searchPlaceholder="Search by guide, package, or feedback"
      subtitle="Customer reviews of package guides and visa processing, plus any you add. The average becomes the guide's rating here and on the website."
      title="Guide Reviews"
    />
  )
}
