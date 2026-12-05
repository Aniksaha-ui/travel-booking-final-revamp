import { Badge } from '../../../components/ui/Badge'

/** Meal / Hotel / Vehicle inclusion chips for a package. */
export function PackageFeatureBadgeList({ packageItem }) {
  const badges = [
    { active: packageItem.includesMeal, label: 'Meal' },
    { active: packageItem.includesHotel, label: 'Hotel' },
    { active: packageItem.includesBus, label: 'Vehicle' },
  ]

  return (
    <div className="flex flex-wrap gap-1.5">
      {badges.map((badge) => (
        <Badge
          key={badge.label}
          tone={badge.active ? 'primary' : 'neutral'}
          className={badge.active ? 'font-semibold' : 'text-slate-400 line-through decoration-slate-300'}
        >
          {badge.label}
        </Badge>
      ))}
    </div>
  )
}
