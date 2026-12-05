import { Loader } from '../ui/Loader'

/** Suspense fallback for lazy routes. Sits inside the app shell content area. */
export default function FullPageLoader({ message = 'Loading...', subtext = 'Please wait while we prepare the page.' }) {
  return (
    <div className="grid min-h-[calc(100dvh-9rem)] w-full flex-1 place-items-center px-6 py-10 md:min-h-[24rem]">
      <div className="flex flex-col items-center text-center">
        <Loader size="lg" />
        <p className="mt-5 text-sm font-semibold text-slate-800">{message}</p>
        <p className="mt-1.5 text-xs text-slate-500">{subtext}</p>
      </div>
    </div>
  )
}
