import { Paperclip, ReceiptText, Save } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useToast } from '../../../components/common/Toaster'
import { Button, Loader, OutlinedField, outlinedControlClass, PageContainer, PageHeader } from '../../../components/ui'
import { useAuthContext } from '../../../contexts/AuthContext'
import { getCostingById, saveCosting } from '../service/guidePackagesService'

const EMPTY_FORM = { cost_type: '', cost_amount: '', description: '', attachment: null }

export default function GuidePackageCostingFormPage({ action }) {
  const { packageId, costId } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { auth } = useAuthContext()
  const isEdit = action === 'update'
  const backPath = `/guide/my-packageCosting/${packageId}`
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)

  useEffect(() => {
    if (!isEdit) return undefined
    let active = true

    ;(async () => {
      try {
        const data = await getCostingById(costId)
        const item = Array.isArray(data) ? data[0] : data
        if (active && item) {
          setForm({
            cost_type: item.cost_type || '',
            cost_amount: item.cost_amount || '',
            description: item.description || '',
            attachment: null,
          })
        }
      } catch (error) {
        toast.error(error.message || 'Unable to load costing entry.')
        navigate(backPath)
      } finally {
        if (active) setLoading(false)
      }
    })()

    return () => {
      active = false
    }
  }, [backPath, costId, isEdit, navigate, toast])

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }))

  const submit = async (event) => {
    event.preventDefault()
    try {
      setSaving(true)
      const data = new FormData()
      data.append('package_id', packageId)
      data.append('guide_id', auth.user?.id || '')
      data.append('cost_type', form.cost_type.trim())
      data.append('cost_amount', form.cost_amount)
      data.append('description', form.description.trim())
      if (isEdit) data.append('costing_id', costId)
      if (form.attachment) data.append('attachment', form.attachment)
      await saveCosting(data, isEdit)
      toast.success(`Cost entry ${isEdit ? 'updated' : 'added'} successfully.`)
      navigate(backPath)
    } catch (error) {
      toast.error(error.message || 'Unable to save costing entry.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <PageContainer className="max-w-4xl">
      <PageHeader
        icon={ReceiptText}
        eyebrow="Guide workspace"
        title={isEdit ? 'Update Cost Entry' : 'Add Cost Entry'}
        description="Keep a clear expense record for the assigned package."
        backTo={backPath}
        backLabel="Back to package costing"
      />

      <form onSubmit={submit} className="card overflow-hidden">
        <div className="p-5 sm:p-6">
          {loading ? (
            <div className="grid place-items-center py-16">
              <Loader size="md" />
            </div>
          ) : (
            <div className="grid gap-x-4 gap-y-5 md:grid-cols-2">
              <OutlinedField label="Cost Type">
                <input
                  required
                  value={form.cost_type}
                  onChange={(event) => update('cost_type', event.target.value)}
                  placeholder="e.g. Transport, meals, entry fee"
                  className={outlinedControlClass}
                />
              </OutlinedField>
              <OutlinedField label="Amount">
                <input
                  required
                  min="0"
                  step="0.01"
                  type="number"
                  value={form.cost_amount}
                  onChange={(event) => update('cost_amount', event.target.value)}
                  placeholder="Enter amount"
                  className={outlinedControlClass}
                />
              </OutlinedField>
              <div className="md:col-span-2">
                <OutlinedField label="Description">
                  <textarea
                    rows={5}
                    value={form.description}
                    onChange={(event) => update('description', event.target.value)}
                    placeholder="Add context for this expense, such as vendor, date, or purpose."
                    className="w-full resize-y border-0 bg-transparent p-0 text-sm text-slate-800 outline-none placeholder:text-slate-400"
                  />
                </OutlinedField>
              </div>
              <label className="flex cursor-pointer flex-wrap items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 transition hover:border-primary-300 hover:bg-primary-50/40 md:col-span-2">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-white text-primary-600 ring-1 ring-slate-200">
                  <Paperclip size={18} />
                </span>
                <span className="min-w-0 flex-1">
                  <strong className="block text-sm font-semibold text-slate-900">Attach receipt or proof</strong>
                  <small className="mt-0.5 block truncate text-xs text-slate-500">
                    {form.attachment?.name || 'Optional: select an image or document.'}
                  </small>
                </span>
                <input
                  className="max-w-[220px] text-xs text-slate-500 file:mr-3 file:rounded-md file:border-0 file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-slate-700 file:ring-1 file:ring-slate-200"
                  type="file"
                  onChange={(event) => update('attachment', event.target.files?.[0] || null)}
                />
              </label>
            </div>
          )}
        </div>
        <footer className="flex flex-wrap justify-end gap-2 border-t border-slate-100 bg-slate-50/80 px-5 py-4 sm:px-6">
          <Button variant="secondary" onClick={() => navigate(backPath)}>
            Cancel
          </Button>
          <Button type="submit" icon={Save} loading={saving} disabled={loading}>
            {saving ? 'Saving...' : 'Save Cost Entry'}
          </Button>
        </footer>
      </form>
    </PageContainer>
  )
}
