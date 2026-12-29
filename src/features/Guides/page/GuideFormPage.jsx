import { Save, UserRound } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useToast } from '../../../components/common/Toaster'
import {
  Button,
  FormSection,
  PageContainer,
  PageHeader,
  PageLoadingState,
} from '../../../components/ui'
import { APP_ROUTES } from '../../../constants/routes'
import { createGuide, fetchGuideById, updateGuide } from '../service/guidesService'

const INITIAL_FORM_STATE = {
  id: '',
  user_id: '',
  name: '',
  email: '',
  phone: '',
  bio: '',
  password: '',
}

export default function GuideFormPage({ action = 'add' }) {
  const navigate = useNavigate()
  const toast = useToast()
  const { id } = useParams()
  const isEditing = action === 'update'

  const [formData, setFormData] = useState(INITIAL_FORM_STATE)
  const [isLoading, setIsLoading] = useState(isEditing)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!isEditing || !id) {
      return undefined
    }

    let mounted = true

    const loadGuide = async () => {
      setIsLoading(true)

      try {
        const data = await fetchGuideById(id)
        if (!mounted) return

        setFormData({
          id: data?.id ?? id,
          user_id: data?.user_id ?? '',
          name: data?.name ?? '',
          email: data?.email ?? '',
          phone: data?.phone ?? '',
          bio: data?.bio ?? '',
          password: '',
        })
      } catch (error) {
        if (!mounted) return
        toast.error(error.message || 'Unable to load guide details.')
        navigate(APP_ROUTES.guides)
      } finally {
        if (mounted) {
          setIsLoading(false)
        }
      }
    }

    void loadGuide()

    return () => {
      mounted = false
    }
  }, [id, isEditing, navigate, toast])

  const handleChange = (field, value) => {
    setFormData((current) => ({
      ...current,
      [field]: value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!String(formData.name).trim()) {
      toast.error('Guide name is required.')
      return
    }

    if (!String(formData.email).trim()) {
      toast.error('Email address is required.')
      return
    }

    if (!String(formData.phone).trim()) {
      toast.error('Phone number is required.')
      return
    }

    try {
      setIsSubmitting(true)

      if (isEditing) {
        await updateGuide(formData)
        toast.success('Guide updated successfully.')
      } else {
        await createGuide(formData)
        toast.success('Guide created successfully.')
      }

      navigate(APP_ROUTES.guides)
    } catch (error) {
      toast.error(error.message || `Unable to ${isEditing ? 'update' : 'create'} guide.`)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return <PageLoadingState message="Loading guide details..." />
  }

  return (
    <PageContainer>
      <PageHeader
        icon={UserRound}
        eyebrow="Operations"
        title={isEditing ? 'Update Guide' : 'Create Guide'}
        description="Maintain tour guide contact details and biography."
        backTo={APP_ROUTES.guides}
        backLabel="Back to guides"
      />

      <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
        <FormSection
          title="Guide Profile"
          description="Enter core contact information and biography for this tour guide."
        >
          <div className="grid gap-4 md:grid-cols-2">
            <label className="crud-field">
              <span>Guide Name</span>
              <input
                name="name"
                type="text"
                required
                placeholder="Enter guide full name"
                value={formData.name}
                onChange={(event) => handleChange('name', event.target.value)}
              />
            </label>

            <label className="crud-field">
              <span>Email</span>
              <input
                name="email"
                type="email"
                required
                placeholder="guide@example.com"
                value={formData.email}
                onChange={(event) => handleChange('email', event.target.value)}
              />
            </label>

            <label className="crud-field">
              <span>Phone</span>
              <input
                name="phone"
                type="tel"
                required
                placeholder="Enter phone number"
                value={formData.phone}
                onChange={(event) => handleChange('phone', event.target.value)}
              />
            </label>

            <label className="crud-field">
              <span>{isEditing ? 'New Password (optional)' : 'Password'}</span>
              <input
                name="password"
                type="password"
                autoComplete="new-password"
                required={!isEditing}
                minLength={8}
                placeholder={isEditing ? 'Leave empty to keep the current one' : 'At least 8 characters'}
                value={formData.password}
                onChange={(event) => handleChange('password', event.target.value)}
              />
            </label>

            <label className="crud-field md:col-span-2">
              <span>Bio Data</span>
              <textarea
                name="bio"
                rows={4}
                placeholder="Languages spoken, regions covered, years of guiding experience..."
                value={formData.bio}
                onChange={(event) => handleChange('bio', event.target.value)}
              />
            </label>
          </div>
        </FormSection>

        <div className="flex flex-wrap justify-end gap-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <Button variant="secondary" onClick={() => navigate(APP_ROUTES.guides)}>
            Cancel
          </Button>
          <Button type="submit" icon={Save} loading={isSubmitting}>
            {isSubmitting ? 'Saving...' : isEditing ? 'Update Guide' : 'Create Guide'}
          </Button>
        </div>
      </form>
    </PageContainer>
  )
}
