export const visaCountriesColumns = [
  {
    accessor: 'serial',
    id: 'serial',
    label: 'SL',
    width: '72px',
  },
  {
    id: 'name',
    label: 'Name',
    render: (item) => (
      <div className="space-y-2">
        <div className="font-semibold text-slate-900">{item.name}</div>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex rounded-full border px-2 py-1 text-[10px] font-bold uppercase tracking-[0.08em] ${
              item.isPopular
                ? 'border-primary-200 bg-primary-50 text-primary-600'
                : 'border-slate-200 bg-slate-100 text-slate-600'
            }`}
          >
            {item.isPopular ? 'Popular' : 'Standard'}
          </span>
          {item.flag ? <span className="text-xs text-slate-500">Flag linked</span> : null}
        </div>
      </div>
    ),
    width: '240px',
  },
  {
    accessor: 'isoCodeLabel',
    id: 'isoCode',
    label: 'ISO Code',
    width: '120px',
  },
  {
    accessor: 'nationalityName',
    id: 'nationality',
    label: 'Nationality',
    width: '190px',
  },
  {
    accessor: 'displayOrderLabel',
    id: 'displayOrder',
    label: 'Display Order',
    width: '140px',
  },
  {
    id: 'status',
    label: 'Status',
    render: (item) => (
      <span
        className={`inline-flex min-w-[86px] justify-center rounded-full border px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.08em] ${
          item.isActive
            ? 'border-emerald-200 bg-emerald-50 text-emerald-600'
            : 'border-rose-200 bg-rose-50 text-rose-600'
        }`}
      >
        {item.statusLabel}
      </span>
    ),
    width: '140px',
  },
]
