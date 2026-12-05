import { BarChart3, CalendarCheck, Plane, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { BRAND } from '../../../constants/brand'
import LoginForm from '../component/LoginForm'

function InfoTile({ icon: Icon, label, text }) {
  return (
    <div className="rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur-sm">
      <span className="mb-3 grid h-7 w-7 place-items-center rounded-lg bg-white/15 text-primary-50">
        <Icon className="h-4 w-4" />
      </span>
      <p className="text-sm font-semibold">{label}</p>
      <p className="mt-0.5 text-xs leading-5 text-primary-100">{text}</p>
    </div>
  )
}

function BrandLogo() {
  const [status, setStatus] = useState('loading')
  const showImage = status === 'loaded'

  return (
    <span className="inline-flex min-h-11 items-center rounded-xl bg-white px-3.5 py-2 shadow-sm ring-1 ring-slate-200/60">
      {!showImage ? (
        <span className="flex items-center gap-2 text-base font-bold tracking-tight text-slate-900">
          <Plane className="h-5 w-5 text-primary-600" />
          {BRAND.logoAlt}
        </span>
      ) : null}
      {status !== 'failed' ? (
        <img
          src={BRAND.logoUrl}
          alt={BRAND.logoAlt}
          className={showImage ? 'h-7 w-auto sm:h-8' : 'sr-only'}
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('failed')}
        />
      ) : null}
    </span>
  )
}

export default function LoginPage() {
  return (
    <div className="relative flex min-h-dvh justify-center overflow-x-hidden bg-slate-100/90 p-0 sm:items-center sm:p-6 lg:p-8">
      <div
        aria-hidden
        className="pointer-events-none absolute -left-32 -top-28 h-96 w-96 rounded-full bg-[rgba(74,117,186,0.14)] blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-40 -right-24 h-[28rem] w-[28rem] rounded-full bg-[rgba(153,181,223,0.34)] blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/70 blur-3xl"
      />

      <main className="relative z-10 grid w-full min-w-0 max-w-5xl self-stretch overflow-hidden rounded-none border-y border-white/70 bg-white shadow-2xl shadow-primary-900/10 sm:self-auto sm:rounded-2xl sm:border lg:grid-cols-[1.08fr_0.92fr]">
        <section className="relative hidden min-h-[620px] overflow-hidden bg-primary-800 p-10 text-white lg:flex lg:flex-col">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_15%,rgba(255,255,255,.18),transparent_30%),radial-gradient(circle_at_90%_88%,rgba(110,160,234,.42),transparent_38%)]" />
          <div className="relative">
            <BrandLogo />
          </div>
          <div className="relative my-auto max-w-md">
            <span className="mb-5 inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-primary-50">
              TRAVEL OPERATIONS
            </span>
            <h1 className="text-4xl font-bold leading-tight tracking-tight">
              Manage routes, bookings, and reports from one workspace.
            </h1>
            <p className="mt-5 max-w-sm text-sm leading-6 text-primary-100">
              Secure access for daily travel administration — trips, tickets, visas, payments and finance.
            </p>
          </div>
          <div className="relative grid grid-cols-3 gap-3">
            <InfoTile icon={CalendarCheck} label="Bookings" text="Trips, seats and tickets." />
            <InfoTile icon={BarChart3} label="Reports" text="Sales and finance insights." />
            <InfoTile icon={ShieldCheck} label="Secure" text="Role-based access." />
          </div>
        </section>

        <section className="flex min-h-dvh min-w-0 flex-col justify-center px-4 py-7 sm:min-h-[min(680px,calc(100dvh-3rem))] sm:px-10 sm:py-10 lg:min-h-[620px] lg:px-12">
          <div className="mb-6 lg:hidden">
            <BrandLogo />
          </div>
          <LoginForm />
          <div className="mt-6 border-t border-slate-100 pt-4 text-center sm:mt-7 sm:pt-5">
            <p className="text-xs leading-5 text-slate-500">
              <ShieldCheck className="-mt-0.5 mr-1 inline-block h-3.5 w-3.5" />
              We will never ask for your password via phone or email.
            </p>
          </div>
        </section>
      </main>
    </div>
  )
}
