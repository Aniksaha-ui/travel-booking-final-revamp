import { Compass } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { APP_ROUTES } from '../constants/routes'

/** Rendered inside the app shell for unknown authenticated URLs. */
export default function NotFoundPage() {
  return (
    <div className="grid min-h-[calc(100dvh-10rem)] place-items-center">
      <div className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-12">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary-50 text-primary-600">
          <Compass className="h-7 w-7" />
        </span>
        <p className="mt-6 inline-flex rounded-full border border-slate-300 bg-slate-50 px-3 py-1 text-xs font-semibold tracking-[0.18em] text-slate-600">
          ERROR 404
        </p>
        <h1 className="mt-4 text-2xl font-semibold leading-tight text-slate-900 sm:text-3xl">
          This page took a wrong turn.
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-slate-600">
          The page you requested does not exist or may have been moved. Use one of the actions below to continue.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button to={APP_ROUTES.dashboard}>Go to dashboard</Button>
          <Button variant="secondary" onClick={() => window.history.back()}>
            Go back
          </Button>
        </div>
      </div>
    </div>
  )
}
