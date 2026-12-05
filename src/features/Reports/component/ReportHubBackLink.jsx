import { useLocation } from 'react-router-dom'
import { PageBackLink } from '../../../components/ui/PageHeader'
import { APP_ROUTES } from '../../../constants/routes'

/** Returns to the reports hub, reopening the category the user came from. */
export function ReportHubBackLink() {
  const location = useLocation()
  const reportCategory = location.state?.reportCategory
  const reportHubPath = reportCategory ? `${APP_ROUTES.reports}?category=${reportCategory}` : APP_ROUTES.reports

  return <PageBackLink to={reportHubPath}>{reportCategory ? 'Back to report list' : 'Back to reports'}</PageBackLink>
}
