import { LayoutPanelLeft, Save, ShieldCheck } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useToast } from '../../../components/common/Toaster'
import {
  Button,
  FormActions,
  FormSection,
  PageContainer,
  PageHeader,
  PageHeaderMeta,
  PageLoadingState,
  PreviewField,
} from '../../../components/ui'
import { APP_ROUTES } from '../../../constants/routes'
import { useAuthContext } from '../../../contexts/AuthContext'
import {
  MENU_ITEM_FORM_DEFAULT_VALUES,
  MENU_ITEM_LOCATION_SUGGESTIONS,
  MENU_ITEM_ROLE_OPTIONS,
} from '../constants/menuItems.constants'
import { createMenuItem, getMenuItemById, updateMenuItem } from '../service/menuItemsService'
import {
  buildMenuItemPayload,
  formatMenuItemRoleLabel,
  getMenuItemLocationToneClassName,
  getMenuItemRoleToneClassName,
} from '../utils/menuItemsUtils'

export default function MenuItemFormPage({ action = 'add' }) {
  const navigate = useNavigate()
  const toast = useToast()
  const { loadMenu } = useAuthContext()
  const { id } = useParams()
  const isEditing = action === 'update'
  const [formData, setFormData] = useState(MENU_ITEM_FORM_DEFAULT_VALUES)
  const [isLoading, setIsLoading] = useState(isEditing)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!isEditing || !id) {
      return undefined
    }

    let mounted = true

    const loadRecord = async () => {
      setIsLoading(true)

      try {
        const menuItem = await getMenuItemById(id)

        if (!mounted) {
          return
        }

        setFormData(menuItem)
      } catch (error) {
        if (!mounted) {
          return
        }

        toast.error(error.message || 'Unable to load menu item details.')
        navigate(APP_ROUTES.menuItems)
      } finally {
        if (mounted) {
          setIsLoading(false)
        }
      }
    }

    void loadRecord()

    return () => {
      mounted = false
    }
  }, [id, isEditing, navigate, toast])

  const activeRoles = useMemo(() => new Set(formData.roles), [formData.roles])

  const updateField = (name, value) => {
    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }))
  }

  const toggleRole = (role) => {
    setFormData((currentData) => {
      const nextRoles = currentData.roles.includes(role)
        ? currentData.roles.filter((currentRole) => currentRole !== role)
        : [...currentData.roles, role]

      return {
        ...currentData,
        roles: nextRoles,
      }
    })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!formData.title.trim()) {
      toast.error('Menu title is required.')
      return
    }

    if (!formData.path.trim()) {
      toast.error('Menu path is required.')
      return
    }

    if (!formData.icon.trim()) {
      toast.error('Menu icon is required.')
      return
    }

    if (!formData.location.trim()) {
      toast.error('Menu location is required.')
      return
    }

    if (!formData.roles.length) {
      toast.error('Select at least one role.')
      return
    }

    try {
      setIsSubmitting(true)
      const payload = buildMenuItemPayload(formData)

      if (isEditing && id) {
        await updateMenuItem(id, payload)
        toast.success('Menu item updated successfully.')
      } else {
        await createMenuItem(payload)
        toast.success('Menu item created successfully.')
      }

      await loadMenu({ force: true }).catch(() => {})
      navigate(APP_ROUTES.menuItems)
    } catch (error) {
      toast.error(error.message || `Unable to ${isEditing ? 'update' : 'create'} menu item.`)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return <PageLoadingState message="Loading menu item form..." />
  }

  return (
    <PageContainer>
      <PageHeader
        icon={LayoutPanelLeft}
        eyebrow="Settings"
        title={isEditing ? 'Update Menu Item' : 'Create Menu Item'}
        description="Define the route, icon, placement, and role visibility for this navigation entry."
        backTo={APP_ROUTES.menuItems}
        backLabel="Back to menu items"
        meta={
          <PageHeaderMeta className={getMenuItemLocationToneClassName(formData.location)}>
            {formData.location || MENU_ITEM_FORM_DEFAULT_VALUES.location}
          </PageHeaderMeta>
        }
      />

      <form className="grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_360px]" onSubmit={handleSubmit}>
        <FormSection
          title="Navigation Details"
          description="Set the label, route, visual icon key, and placement used by the menu system."
        >
          <div className="grid gap-4 md:grid-cols-2">
            <label className="crud-field md:col-span-2">
              <span>Title</span>
              <input
                name="title"
                placeholder="Settings"
                value={formData.title}
                onChange={(event) => updateField('title', event.target.value)}
              />
            </label>

            <label className="crud-field md:col-span-2">
              <span>Path</span>
              <input
                name="path"
                placeholder="/admin/settings"
                value={formData.path}
                onChange={(event) => updateField('path', event.target.value)}
              />
            </label>

            <label className="crud-field">
              <span>Icon</span>
              <input
                name="icon"
                placeholder="SettingsIcon"
                value={formData.icon}
                onChange={(event) => updateField('icon', event.target.value)}
              />
            </label>

            <label className="crud-field">
              <span>Order</span>
              <input
                min="0"
                name="order"
                placeholder="0"
                type="number"
                value={formData.order}
                onChange={(event) => updateField('order', event.target.value)}
              />
            </label>

            <label className="crud-field md:col-span-2">
              <span>Location</span>
              <input
                list="menu-item-location-options"
                name="location"
                placeholder="sidebar"
                value={formData.location}
                onChange={(event) => updateField('location', event.target.value)}
              />
              <datalist id="menu-item-location-options">
                {MENU_ITEM_LOCATION_SUGGESTIONS.map((location) => (
                  <option key={location} value={location} />
                ))}
              </datalist>
              <small className="crud-field__hint">
                Use the legacy placement key the backend expects, such as `sidebar`.
              </small>
            </label>
          </div>

          <div className="mt-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <ShieldCheck size={16} className="text-primary-600" />
              <span>Roles</span>
            </div>

            <div className="flex flex-wrap gap-3">
              {MENU_ITEM_ROLE_OPTIONS.map((roleOption) => {
                const isActive = activeRoles.has(roleOption.value)

                return (
                  <button
                    key={roleOption.value}
                    type="button"
                    className={`inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold transition sm:w-auto sm:justify-start ${
                      isActive
                        ? getMenuItemRoleToneClassName(roleOption.value)
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                    onClick={() => toggleRole(roleOption.value)}
                  >
                    {formatMenuItemRoleLabel(roleOption.value)}
                  </button>
                )
              })}
            </div>
          </div>

          <FormActions>
            <Button variant="secondary" onClick={() => navigate(APP_ROUTES.menuItems)}>
              Cancel
            </Button>
            <Button type="submit" icon={Save} loading={isSubmitting}>
              {isSubmitting ? 'Saving...' : isEditing ? 'Update Menu Item' : 'Create Menu Item'}
            </Button>
          </FormActions>
        </FormSection>

        <div className="space-y-5">
          <FormSection
            title="Live Preview"
            description="Check how this record will read before you save it to the admin navigation."
          >
            <div className="space-y-3">
              <PreviewField label="Menu Title">{formData.title || 'Untitled menu item'}</PreviewField>

              <PreviewField label="Route">
                <code className="font-mono text-sm font-medium text-slate-700">
                  {formData.path || '/admin/example-route'}
                </code>
              </PreviewField>

              <PreviewField label="Visibility">
                <div className="mt-1 flex flex-wrap gap-2">
                  {formData.roles.length ? (
                    formData.roles.map((role) => (
                      <span
                        key={role}
                        className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold ${getMenuItemRoleToneClassName(
                          role,
                        )}`}
                      >
                        {formatMenuItemRoleLabel(role)}
                      </span>
                    ))
                  ) : (
                    <span className="text-sm font-normal text-slate-500">No roles selected yet.</span>
                  )}
                </div>
              </PreviewField>
            </div>
          </FormSection>

          <FormSection
            title="Ops Note"
            description="These settings update the same menu records used by the sidebar, so changes affect navigation after refresh."
          >
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm leading-6 text-slate-500">
              Keep the path and icon keys aligned with the rest of the admin routes. If an item should appear for both
              admin and guide, enable both roles before saving.
            </div>
          </FormSection>
        </div>
      </form>
    </PageContainer>
  )
}
