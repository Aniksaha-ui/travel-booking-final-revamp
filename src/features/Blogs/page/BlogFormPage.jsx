import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  CalendarClock,
  FileText,
  GripVertical,
  Laptop,
  Plus,
  Save,
  Smartphone,
  Trash2,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useToast } from '../../../components/common/Toaster'
import {
  Button,
  FilterChips,
  FormSection,
  PageContainer,
  PageHeader,
  PageHeaderMeta,
  PageLoadingState,
  PreviewField,
} from '../../../components/ui'
import { APP_ROUTES } from '../../../constants/routes'
import { BLOG_COMPONENT_TYPES, BLOG_STATUS_OPTIONS } from '../constants/blogs.constants'
import { createBlog, getBlogDetails, updateBlog } from '../service/blogsService'
import {
  buildBlogFormState,
  buildBlogPayload,
  createEmptyBlogComponent,
  formatBlogStatusLabel,
  generateBlogHtml,
  getBlogStatusToneClassName,
  slugifyBlogTitle,
} from '../utils/blogsUtils'

function AlignmentButton({ active, children, onClick, title }) {
  return (
    <button
      type="button"
      className={`flex h-8 w-8 items-center justify-center rounded-lg border transition ${
        active
          ? 'border-primary-200 bg-primary-50 text-primary-600'
          : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-900'
      }`}
      onClick={onClick}
      title={title}
    >
      {children}
    </button>
  )
}

function ComponentEditor({ component, index, isDragging, onChangeContent, onChangeSetting, onMove, onRemove }) {
  return (
    <article
      className={`rounded-xl border bg-white shadow-sm transition ${
        isDragging ? 'border-primary-200 opacity-60' : 'border-slate-200'
      }`}
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-sm font-bold text-primary-700">
            {BLOG_COMPONENT_TYPES.find((type) => type.id === component.type)?.icon ?? 'P'}
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">
              {BLOG_COMPONENT_TYPES.find((type) => type.id === component.type)?.label ?? 'Block'}
            </p>
            <p className="text-xs text-slate-500">Block {index + 1}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          <span className="inline-flex h-8 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-500">
            <GripVertical size={14} />
            Drag
          </span>

          <div className="flex items-center gap-1">
            <AlignmentButton
              active={(component.settings?.alignment || '') === 'left'}
              onClick={() => onChangeSetting('alignment', 'left')}
              title="Align left"
            >
              <AlignLeft size={14} />
            </AlignmentButton>
            <AlignmentButton
              active={(component.settings?.alignment || '') === 'center'}
              onClick={() => onChangeSetting('alignment', 'center')}
              title="Align center"
            >
              <AlignCenter size={14} />
            </AlignmentButton>
            <AlignmentButton
              active={(component.settings?.alignment || '') === 'right'}
              onClick={() => onChangeSetting('alignment', 'right')}
              title="Align right"
            >
              <AlignRight size={14} />
            </AlignmentButton>
          </div>

          <label className="flex h-8 items-center gap-2 rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-500">
            Txt
            <input
              type="color"
              title="Text color"
              value={component.settings?.color || '#0f172a'}
              onChange={(event) => onChangeSetting('color', event.target.value)}
            />
          </label>

          <label className="flex h-8 items-center gap-2 rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-500">
            Bg
            <input
              type="color"
              title="Background color"
              value={component.settings?.backgroundColor || '#ffffff'}
              onChange={(event) => onChangeSetting('backgroundColor', event.target.value)}
            />
          </label>

          <button
            type="button"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"
            onClick={() => onMove(-1)}
            title="Move up"
          >
            <ArrowUp size={14} />
          </button>
          <button
            type="button"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"
            onClick={() => onMove(1)}
            title="Move down"
          >
            <ArrowDown size={14} />
          </button>
          <button
            type="button"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 bg-white text-rose-600 transition hover:bg-rose-50"
            onClick={onRemove}
            title="Remove block"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </header>

      <div className="space-y-4 p-4">
        {component.type === 'header' ? (
          <label className="crud-field">
            <span>Heading</span>
            <input
              placeholder="Enter section heading"
              value={component.content}
              onChange={(event) => onChangeContent(event.target.value)}
            />
          </label>
        ) : null}

        {component.type === 'subheader' ? (
          <label className="crud-field">
            <span>Subheading</span>
            <input
              placeholder="Enter subsection heading"
              value={component.content}
              onChange={(event) => onChangeContent(event.target.value)}
            />
          </label>
        ) : null}

        {component.type === 'paragraph' ? (
          <label className="crud-field">
            <span>Paragraph</span>
            <textarea
              placeholder="Write the main paragraph content..."
              rows={5}
              value={component.content}
              onChange={(event) => onChangeContent(event.target.value)}
            />
          </label>
        ) : null}

        {component.type === 'quote' ? (
          <label className="crud-field">
            <span>Quote</span>
            <textarea
              placeholder="Add a pull quote or testimonial..."
              rows={4}
              value={component.content}
              onChange={(event) => onChangeContent(event.target.value)}
            />
          </label>
        ) : null}

        {component.type === 'code' ? (
          <label className="crud-field">
            <span>Code</span>
            <textarea
              className="font-mono"
              placeholder="Paste code sample..."
              rows={6}
              value={component.content}
              onChange={(event) => onChangeContent(event.target.value)}
            />
          </label>
        ) : null}

        {component.type === 'highlight' ? (
          <label className="crud-field">
            <span>Highlight</span>
            <textarea
              placeholder="Call out an important takeaway..."
              rows={4}
              value={component.content}
              onChange={(event) => onChangeContent(event.target.value)}
            />
          </label>
        ) : null}

        {component.type === 'footer' ? (
          <label className="crud-field">
            <span>Footer Note</span>
            <textarea
              placeholder="Add a closing note or CTA..."
              rows={3}
              value={component.content}
              onChange={(event) => onChangeContent(event.target.value)}
            />
          </label>
        ) : null}

        {component.type === 'image' ? (
          <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_220px]">
            <div className="space-y-4">
              <label className="crud-field">
                <span>Image URL</span>
                <input
                  placeholder="https://example.com/cover.jpg"
                  value={component.content}
                  onChange={(event) => onChangeContent(event.target.value)}
                />
              </label>
              <label className="crud-field">
                <span>Caption</span>
                <input
                  placeholder="Optional image caption"
                  value={component.settings?.caption || ''}
                  onChange={(event) => onChangeSetting('caption', event.target.value)}
                />
              </label>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
              {component.content ? (
                <img alt="Block preview" className="h-full w-full object-cover" src={component.content} />
              ) : (
                <div className="flex h-full min-h-[180px] items-center justify-center px-4 text-center text-sm font-medium text-slate-500">
                  Image preview
                </div>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </article>
  )
}

export default function BlogFormPage({ action = 'add' }) {
  const navigate = useNavigate()
  const toast = useToast()
  const { id } = useParams()
  const isEditing = action === 'update'
  const [formData, setFormData] = useState(buildBlogFormState())
  const [components, setComponents] = useState([])
  const [isLoading, setIsLoading] = useState(isEditing)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [viewMode, setViewMode] = useState('desktop')
  const draggedIndexRef = useRef(null)
  const [draggingIndex, setDraggingIndex] = useState(null)
  const dragOverIndexRef = useRef(null)

  useEffect(() => {
    if (!isEditing || !id) {
      return undefined
    }

    let mounted = true

    const loadBlog = async () => {
      setIsLoading(true)

      try {
        const blog = await getBlogDetails(id)

        if (!mounted) {
          return
        }

        const nextFormState = buildBlogFormState(blog)
        setFormData(nextFormState)
        setComponents(nextFormState.components)
      } catch (error) {
        if (!mounted) {
          return
        }

        toast.error(error.message || 'Unable to load blog details.')
        navigate(APP_ROUTES.blogs)
      } finally {
        if (mounted) {
          setIsLoading(false)
        }
      }
    }

    void loadBlog()

    return () => {
      mounted = false
    }
  }, [id, isEditing, navigate, toast])

  const previewHtml = useMemo(() => generateBlogHtml(components), [components])

  const updateField = (name, value) => {
    setFormData((currentData) => {
      if (name !== 'title') {
        return {
          ...currentData,
          [name]: value,
        }
      }

      const nextSlug = slugifyBlogTitle(value)
      const shouldSyncSlug =
        !isEditing && (!currentData.slug || currentData.slug === slugifyBlogTitle(currentData.title))

      return {
        ...currentData,
        slug: shouldSyncSlug ? nextSlug : currentData.slug,
        title: value,
      }
    })
  }

  const addComponent = (type) => {
    setComponents((currentComponents) => [...currentComponents, createEmptyBlogComponent(type)])
  }

  const updateComponentContent = (componentId, value) => {
    setComponents((currentComponents) =>
      currentComponents.map((component) =>
        component.id === componentId
          ? {
              ...component,
              content: value,
            }
          : component,
      ),
    )
  }

  const updateComponentSetting = (componentId, key, value) => {
    setComponents((currentComponents) =>
      currentComponents.map((component) =>
        component.id === componentId
          ? {
              ...component,
              settings: {
                ...component.settings,
                [key]: value,
              },
            }
          : component,
      ),
    )
  }

  const removeComponent = (componentId) => {
    setComponents((currentComponents) => currentComponents.filter((component) => component.id !== componentId))
  }

  const moveComponent = (componentIndex, direction) => {
    setComponents((currentComponents) => {
      const targetIndex = componentIndex + direction

      if (targetIndex < 0 || targetIndex >= currentComponents.length) {
        return currentComponents
      }

      const nextComponents = [...currentComponents]
      const [movedComponent] = nextComponents.splice(componentIndex, 1)
      nextComponents.splice(targetIndex, 0, movedComponent)
      return nextComponents
    })
  }

  const handleToolDragStart = (event, componentType) => {
    event.dataTransfer.setData('blog-component-type', componentType)
    event.dataTransfer.effectAllowed = 'copy'
  }

  const handleCanvasDrop = (event) => {
    event.preventDefault()
    const componentType = event.dataTransfer.getData('blog-component-type')

    if (!componentType) {
      return
    }

    addComponent(componentType)
  }

  const handleComponentDragStart = (event, index) => {
    draggedIndexRef.current = index
    setDraggingIndex(index)
    event.dataTransfer.effectAllowed = 'move'
  }

  const handleComponentDragEnd = () => {
    const draggedIndex = draggedIndexRef.current
    setDraggingIndex(null)
    const dragOverIndex = dragOverIndexRef.current

    if (draggedIndex === null || dragOverIndex === null || draggedIndex === dragOverIndex) {
      draggedIndexRef.current = null
      dragOverIndexRef.current = null
      return
    }

    setComponents((currentComponents) => {
      const nextComponents = [...currentComponents]
      const [movedComponent] = nextComponents.splice(draggedIndex, 1)
      nextComponents.splice(dragOverIndex, 0, movedComponent)
      return nextComponents
    })

    draggedIndexRef.current = null
    dragOverIndexRef.current = null
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!formData.title.trim()) {
      toast.error('Blog title is required.')
      return
    }

    try {
      setIsSubmitting(true)
      const payload = buildBlogPayload(formData, components)

      if (isEditing && id) {
        await updateBlog(id, payload)
        toast.success('Blog updated successfully.')
      } else {
        await createBlog(payload)
        toast.success('Blog created successfully.')
      }

      navigate(APP_ROUTES.blogs)
    } catch (error) {
      toast.error(error.message || `Unable to ${isEditing ? 'update' : 'create'} blog.`)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return <PageLoadingState message="Loading blog builder..." />
  }

  return (
    <PageContainer>
      <PageHeader
        icon={FileText}
        eyebrow="Content"
        title={isEditing ? 'Edit Blog' : 'Create Blog'}
        description="Build the article layout with reusable content blocks, SEO metadata, and a live preview before publishing."
        backTo={APP_ROUTES.blogs}
        backLabel="Back to blogs"
        meta={
          <>
            <PageHeaderMeta icon={CalendarClock}>
              {components.length} block{components.length === 1 ? '' : 's'}
            </PageHeaderMeta>
            <PageHeaderMeta className={getBlogStatusToneClassName(formData.status)}>
              {formatBlogStatusLabel(formData.status)}
            </PageHeaderMeta>
          </>
        }
      />

      <form onSubmit={handleSubmit}>
        <div className="grid gap-5 lg:grid-cols-[260px_minmax(0,1fr)] 2xl:grid-cols-[280px_minmax(0,1fr)_minmax(320px,0.9fr)]">
          <div className="space-y-5">
            <FormSection
              title="Builder Toolbox"
              description="Drag a block into the canvas or tap add to insert it at the end."
            >
              <div className="space-y-3">
                {BLOG_COMPONENT_TYPES.map((componentType) => (
                  <button
                    key={componentType.id}
                    type="button"
                    className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-left transition hover:border-primary-200 hover:bg-primary-50/50"
                    draggable
                    onClick={() => addComponent(componentType.id)}
                    onDragStart={(event) => handleToolDragStart(event, componentType.id)}
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-sm font-bold text-primary-700 ring-1 ring-slate-200">
                        {componentType.icon}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{componentType.label}</p>
                        <p className="text-xs text-slate-500">{componentType.description}</p>
                      </div>
                    </div>

                    <span className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] font-semibold text-slate-600">
                      <Plus size={13} />
                      Add
                    </span>
                  </button>
                ))}
              </div>
            </FormSection>

            <FormSection
              title="Publishing Snapshot"
              description="A quick overview of what this post will carry when saved."
            >
              <div className="space-y-3">
                <PreviewField label="Slug">
                  <span className="break-all">{formData.slug || slugifyBlogTitle(formData.title) || 'blog-slug'}</span>
                </PreviewField>
                <PreviewField label="Meta Description">
                  <span className="font-normal leading-6 text-slate-600">
                    {formData.metaDescription || 'Add a short summary for search and social previews.'}
                  </span>
                </PreviewField>
                <PreviewField label="Publish Date">{formData.publishDate || 'Not scheduled yet'}</PreviewField>
              </div>
            </FormSection>
          </div>

          <div className="space-y-5">
            <FormSection
              title="Blog Metadata"
              description="Set the title, canonical slug, author line, publish date, and SEO summary."
            >
              <div className="grid gap-4 md:grid-cols-2">
                <label className="crud-field md:col-span-2">
                  <span>Title</span>
                  <input
                    name="title"
                    placeholder="Write the article title"
                    value={formData.title}
                    onChange={(event) => updateField('title', event.target.value)}
                  />
                </label>

                <label className="crud-field">
                  <span>Slug</span>
                  <input
                    name="slug"
                    placeholder="blog-slug"
                    value={formData.slug}
                    onChange={(event) => updateField('slug', event.target.value)}
                  />
                  <small className="crud-field__hint">Used for the blog URL and should stay unique.</small>
                </label>

                <label className="crud-field">
                  <span>Author</span>
                  <input
                    name="author"
                    placeholder="Author name"
                    value={formData.author}
                    onChange={(event) => updateField('author', event.target.value)}
                  />
                </label>

                <label className="crud-field">
                  <span>Publish Date</span>
                  <input
                    name="publishDate"
                    type="date"
                    value={formData.publishDate}
                    onChange={(event) => updateField('publishDate', event.target.value)}
                  />
                </label>

                <label className="crud-field">
                  <span>Status</span>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={(event) => updateField('status', event.target.value)}
                  >
                    {BLOG_STATUS_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="crud-field md:col-span-2">
                  <span>Cover Image</span>
                  <input
                    name="coverImage"
                    placeholder="https://example.com/cover.jpg"
                    value={formData.coverImage}
                    onChange={(event) => updateField('coverImage', event.target.value)}
                  />
                </label>

                <label className="crud-field md:col-span-2">
                  <span>Meta Description</span>
                  <textarea
                    name="metaDescription"
                    placeholder="Brief summary for SEO and sharing cards"
                    rows={3}
                    value={formData.metaDescription}
                    onChange={(event) => updateField('metaDescription', event.target.value)}
                  />
                </label>
              </div>
            </FormSection>

            <FormSection
              title="Content Canvas"
              description="Shape the article body with draggable builder blocks and block-level styling controls."
            >
              <div
                className="rounded-xl border border-dashed border-primary-200 bg-slate-50 p-3 sm:p-4"
                onDragOver={(event) => event.preventDefault()}
                onDrop={handleCanvasDrop}
              >
                {components.length ? (
                  <div className="space-y-4">
                    {components.map((component, index) => (
                      <div
                        key={component.id}
                        draggable
                        onDragEnd={handleComponentDragEnd}
                        onDragEnter={() => {
                          dragOverIndexRef.current = index
                        }}
                        onDragOver={(event) => event.preventDefault()}
                        onDragStart={(event) => handleComponentDragStart(event, index)}
                      >
                        <ComponentEditor
                          component={component}
                          index={index}
                          isDragging={draggingIndex === index}
                          onChangeContent={(value) => updateComponentContent(component.id, value)}
                          onChangeSetting={(key, value) => updateComponentSetting(component.id, key, value)}
                          onMove={(direction) => moveComponent(index, direction)}
                          onRemove={() => removeComponent(component.id)}
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 text-center">
                    <p className="text-base font-semibold text-slate-900">Start building the story</p>
                    <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                      Drag a component from the toolbox into this canvas or click add to create your first block.
                    </p>
                  </div>
                )}
              </div>
            </FormSection>

            <div className="flex flex-wrap items-center justify-end gap-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <Button variant="secondary" onClick={() => navigate(APP_ROUTES.blogs)}>
                Cancel
              </Button>
              <Button type="submit" icon={Save} loading={isSubmitting}>
                {isSubmitting ? 'Saving...' : isEditing ? 'Update Blog' : 'Create Blog'}
              </Button>
            </div>
          </div>

          <div className="space-y-5">
            <FormSection
              title="Live Preview"
              description="Review the post as a rendered article before saving it to the blog list."
            >
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <FilterChips
                    size="sm"
                    value={viewMode}
                    onChange={setViewMode}
                    options={[
                      { value: 'desktop', label: 'Desktop', icon: Laptop },
                      { value: 'mobile', label: 'Mobile', icon: Smartphone },
                    ]}
                  />

                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold ${getBlogStatusToneClassName(
                      formData.status,
                    )}`}
                  >
                    {formatBlogStatusLabel(formData.status)}
                  </span>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-100 p-3 sm:p-4">
                  <div
                    className={`mx-auto rounded-xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm ${
                      viewMode === 'mobile' ? 'max-w-[390px]' : 'max-w-none'
                    }`}
                  >
                    <div className="border-b border-slate-200 pb-5">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-1 normal-case tracking-normal ${getBlogStatusToneClassName(
                            formData.status,
                          )}`}
                        >
                          {formatBlogStatusLabel(formData.status)}
                        </span>
                        <span>{formData.publishDate || 'Draft date'}</span>
                      </div>
                      <h1 className="mt-4 text-3xl font-black tracking-tight text-slate-900">
                        {formData.title || 'Your blog title'}
                      </h1>
                      <p className="mt-3 text-sm italic text-slate-500">By {formData.author || 'Author name'}</p>
                      {formData.coverImage ? (
                        <div className="mt-5 overflow-hidden rounded-xl">
                          <img alt="Blog cover" className="h-auto w-full object-cover" src={formData.coverImage} />
                        </div>
                      ) : null}
                    </div>

                    <div className="mt-6" dangerouslySetInnerHTML={{ __html: previewHtml }} />
                  </div>
                </div>
              </div>
            </FormSection>
          </div>
        </div>
      </form>
    </PageContainer>
  )
}
