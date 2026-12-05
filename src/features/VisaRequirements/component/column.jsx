import { Badge } from '../../../components/ui/Badge'

export const visaRequirementsColumns = [
  { id: 'serial', label: 'SL', accessor: 'serial', width: '64px' },
  {
    id: 'document',
    label: 'Document',
    width: '210px',
    render: (row) => (
      <div>
        <p className="font-semibold text-slate-900">{row.documentName}</p>
        <p className="mt-0.5 text-xs text-slate-500">{row.instructions}</p>
      </div>
    ),
  },
  { id: 'country', label: 'Country', accessor: 'countryName', width: '160px' },
  { id: 'visa', label: 'Visa Type', accessor: 'visaName', width: '170px' },
  {
    id: 'required',
    label: 'Required',
    width: '110px',
    render: (row) => <Badge tone={row.isRequired ? 'success' : 'neutral'}>{row.isRequired ? 'Yes' : 'No'}</Badge>,
  },
  {
    id: 'multiple',
    label: 'Multiple',
    width: '115px',
    render: (row) => <Badge tone={row.allowMultiple ? 'primary' : 'neutral'}>{row.allowMultiple ? 'Yes' : 'No'}</Badge>,
  },
  { id: 'order', label: 'Order', accessor: 'sortOrder', width: '80px' },
]
