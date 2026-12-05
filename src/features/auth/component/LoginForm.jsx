import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useToast } from '../../../components/common/Toaster'
import { Alert } from '../../../components/ui/Alert'
import { Button } from '../../../components/ui/Button'
import { OutlinedField, outlinedControlClass } from '../../../components/ui/OutlinedField'
import { APP_ROUTES } from '../../../constants/routes'
import { useAuthContext } from '../../../contexts/AuthContext'
import { AUTH_COPY } from '../constants/auth.constants'
import { validateLoginForm } from '../validation/loginValidation'

const DEFAULT_FORM = {
  email: '',
  password: '',
  rememberMe: true,
}

export default function LoginForm() {
  const { login, loginState } = useAuthContext()
  const toast = useToast()
  const navigate = useNavigate()
  const [formValues, setFormValues] = useState(DEFAULT_FORM)
  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)

  const handleChange = (event) => {
    const { checked, name, type, value } = event.target

    setFormValues((currentValues) => ({
      ...currentValues,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const formErrors = validateLoginForm(formValues)
    setErrors(formErrors)

    if (Object.keys(formErrors).length) {
      toast.error(Object.values(formErrors)[0])
      return
    }

    try {
      await login(formValues)
      navigate(APP_ROUTES.dashboard, { replace: true })
    } catch {
      return
    }
  }

  const isSubmitting = loginState.status === 'loading'

  return (
    <div className="w-full">
      <div className="mb-6 sm:mb-7">
        <p className="text-sm font-semibold text-primary-700">{AUTH_COPY.eyebrow}</p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{AUTH_COPY.pageTitle}</h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">{AUTH_COPY.pageSubtitle}</p>
      </div>

      <form onSubmit={handleSubmit} className="grid w-full min-w-0 gap-5" noValidate>
        <Alert tone="error">{loginState.error}</Alert>

        <OutlinedField label="Email address" error={errors.email}>
          <input
            name="email"
            type="email"
            autoComplete="email"
            value={formValues.email}
            onChange={handleChange}
            placeholder="your@email.com"
            className={outlinedControlClass}
            disabled={isSubmitting}
          />
        </OutlinedField>

        <OutlinedField label="Password" error={errors.password}>
          <input
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            value={formValues.password}
            onChange={handleChange}
            placeholder="Enter your password"
            className={outlinedControlClass}
            disabled={isSubmitting}
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            className="grid h-8 w-8 shrink-0 place-items-center text-slate-400 hover:text-slate-600"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </OutlinedField>

        <label className="flex items-center gap-2 text-sm font-medium text-slate-600">
          <input
            name="rememberMe"
            type="checkbox"
            checked={formValues.rememberMe}
            onChange={handleChange}
            className="h-4 w-4 rounded border-slate-300"
          />
          {AUTH_COPY.rememberMeLabel}
        </label>

        <Button type="submit" size="lg" loading={isSubmitting} className="w-full">
          {isSubmitting ? 'Signing in...' : AUTH_COPY.signInLabel}
        </Button>
      </form>
    </div>
  )
}
