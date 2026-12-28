import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { clsx } from 'clsx'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import AdminDataTable from '../ui/AdminDataTable'
import { StatusBadge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { Modal } from '../ui/Modal'
import { OutlinedField, outlinedControlClass } from '../ui/OutlinedField'
import { PageContainer } from '../ui/PageContainer'
import { PageHeader } from '../ui/PageHeader'
import { Tooltip } from '../ui/Tooltip'
import { useToast } from '../common/Toaster'

const FORM_ID = 'resource-crud-form'

const getDefaultValues = (fields, editingItem = null) =>
  fields.reduce((values, field) => {
    if (field.type === 'file') {
      values[field.name] = ''
      return values
    }

    if (editingItem && editingItem[field.name] !== undefined && editingItem[field.name] !== null) {
      values[field.name] = editingItem[field.name]
      return values
    }

    values[field.name] = field.defaultValue ?? ''
    return values
  }, {})

function ResourceFormModal({ editingItem, fields, isMutating, onClose, onSubmit, title }) {
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm({
    defaultValues: getDefaultValues(fields, editingItem),
    mode: 'onBlur',
  })
  const isSaving = isSubmitting || isMutating

  return (
    <Modal
      isOpen
      onClose={onClose}
      eyebrow={editingItem ? 'Edit record' : 'Create record'}
      title={title}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button type="submit" form={FORM_ID} loading={isSaving}>
            {isSaving ? 'Saving...' : editingItem ? 'Update' : 'Create'}
          </Button>
        </>
      }
    >
      <form
        id={FORM_ID}
        className="grid gap-x-4 gap-y-5 pt-1 sm:grid-cols-2"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        {fields.map((field) => (
          <OutlinedField
            key={field.name}
            label={field.label}
            error={errors[field.name]?.message}
            wrapperClassName={field.type === 'textarea' ? 'sm:col-span-2' : undefined}
          >
            {field.type === 'select' ? (
              <select className={outlinedControlClass} {...register(field.name, field.rules)}>
                <option value="">Select {field.label.toLowerCase()}</option>
                {field.options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            ) : field.type === 'textarea' ? (
              <textarea
                rows={4}
                placeholder={field.placeholder}
                className={clsx(outlinedControlClass, 'h-auto resize-y')}
                {...register(field.name, field.rules)}
              />
            ) : field.type === 'file' ? (
              <input
                type="file"
                accept={field.accept}
                className={outlinedControlClass}
                {...register(field.name, field.rules)}
              />
            ) : (
              <input
                type={field.type ?? 'text'}
                placeholder={field.placeholder}
                className={outlinedControlClass}
                {...register(field.name, field.rules)}
              />
            )}
          </OutlinedField>
        ))}
      </form>
    </Modal>
  )
}

/**
 * Generic list + create/edit/delete page driven by a `useResourceCrud` state
 * object, a column list, and a form field schema.
 */
export default function ResourceCrudPage({
  apiState,
  backLabel,
  backTo,
  canEdit = true,
  columns,
  fields,
  formatSubmitValues,
  icon: Icon,
  loadEditingItem,
  newButtonLabel,
  renderExtraRowActions,
  rowActionsWidth,
  searchPlaceholder,
  subtitle,
  title,
  eyebrow = 'Operations',
}) {
  const toast = useToast()
  const [editingItem, setEditingItem] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [pendingDelete, setPendingDelete] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const { createItem, deleteItem, isLoading, isMutating, items, pagination, search, setPage, setSearch, updateItem } =
    apiState

  const tableColumns = useMemo(
    () =>
      columns.map((column) =>
        column.id === 'status'
          ? {
              ...column,
              render: (row) => <StatusBadge status={String(row.status ?? 'active').toLowerCase()} />,
            }
          : column,
      ),
    [columns],
  )

  const openCreateModal = () => {
    setEditingItem(null)
    setModalOpen(true)
  }

  const openEditModal = async (item) => {
    try {
      const nextEditingItem = loadEditingItem ? await loadEditingItem(item) : item
      setEditingItem(nextEditingItem)
      setModalOpen(true)
    } catch (error) {
      toast.error(error.message || `Unable to load ${title}.`)
    }
  }

  const closeModal = () => {
    setModalOpen(false)
    setEditingItem(null)
  }

  const handleSubmit = async (values) => {
    try {
      const payload = formatSubmitValues ? formatSubmitValues(values, editingItem) : values

      if (editingItem) {
        await updateItem(editingItem.id, payload)
      } else {
        await createItem(payload)
      }

      closeModal()
    } catch (error) {
      toast.error(error.message || `Unable to save ${title}.`)
    }
  }

  const confirmDelete = async () => {
    if (!pendingDelete) return

    setIsDeleting(true)
    try {
      await deleteItem(pendingDelete.id)
      setPendingDelete(null)
    } catch (error) {
      toast.error(error.message || `Unable to delete ${title}.`)
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <PageContainer>
      <PageHeader
        icon={Icon}
        eyebrow={eyebrow}
        title={title}
        description={subtitle}
        backTo={backTo}
        backLabel={backLabel}
        actions={
          <Button icon={Plus} onClick={openCreateModal}>
            {newButtonLabel}
          </Button>
        }
      />

      <AdminDataTable
        columns={tableColumns}
        data={items}
        isLoading={isLoading}
        onPageChange={setPage}
        onSearchChange={(value) => {
          setPage(1)
          setSearch(value)
        }}
        pagination={pagination}
        rowActionsWidth={rowActionsWidth}
        searchPlaceholder={searchPlaceholder}
        search={search}
        renderRowActions={(item) => (
          <div className="routes-table__actions">
            {canEdit ? (
              <Tooltip content="Edit">
                <button
                  type="button"
                  className="routes-icon-button"
                  aria-label={`Edit ${title}`}
                  onClick={() => openEditModal(item)}
                >
                  <Pencil size={16} />
                </button>
              </Tooltip>
            ) : null}
            <Tooltip content="Delete">
              <button
                type="button"
                className="routes-icon-button hover:!text-rose-600"
                aria-label={`Delete ${title}`}
                onClick={() => setPendingDelete(item)}
              >
                <Trash2 size={16} />
              </button>
            </Tooltip>
            {renderExtraRowActions?.(item)}
          </div>
        )}
        resultLabel={
          pagination
            ? `Showing ${pagination.from ?? 0} to ${pagination.to ?? 0} of ${pagination.total ?? 0} entries`
            : `Showing ${items.length} entries`
        }
      />

      {modalOpen ? (
        <ResourceFormModal
          editingItem={editingItem}
          fields={fields}
          isMutating={isMutating}
          onClose={closeModal}
          onSubmit={handleSubmit}
          title={title}
        />
      ) : null}

      <ConfirmDialog
        isOpen={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
        isLoading={isDeleting}
        title="Delete this record?"
        description={`The selected record will be permanently removed from ${title}. This action cannot be undone.`}
      />
    </PageContainer>
  )
}
