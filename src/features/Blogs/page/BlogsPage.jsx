import { FileText, Pencil, Plus, RefreshCcw, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useToast } from '../../../components/common/Toaster'
import AdminDataTable, { AdminTableButton } from '../../../components/ui/AdminDataTable'
import { BlogsOverview } from '../component/BlogsOverview.jsx'
import { blogColumns } from '../component/column.jsx'
import { BLOGS_PAGE_COPY } from '../constants/blogs.constants'
import useBlogs from '../hooks/useBlogs'
import { deleteBlog } from '../service/blogsService'
import { buildBlogMetrics } from '../utils/blogsUtils'
import { Alert, Button, PageContainer, PageHeader, PageHeaderMeta } from '../../../components/ui'

export default function BlogsPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const apiState = useBlogs()
  const [activeDeleteId, setActiveDeleteId] = useState(null)
  const metrics = useMemo(() => buildBlogMetrics(apiState.items), [apiState.items])

  const resultLabel = useMemo(() => {
    if (!apiState.pagination.total && !apiState.items.length) {
      return 'No blogs found.'
    }

    const rangeLabel =
      apiState.pagination.from && apiState.pagination.to
        ? `${apiState.pagination.from}-${apiState.pagination.to}`
        : `${apiState.items.length}`

    return `Showing ${rangeLabel} of ${apiState.pagination.total || apiState.items.length} blog posts`
  }, [apiState.items.length, apiState.pagination.from, apiState.pagination.to, apiState.pagination.total])

  const handleDelete = async (blog) => {
    const shouldDelete = window.confirm(`Delete "${blog.title}"? This action cannot be undone.`)

    if (!shouldDelete) {
      return
    }

    try {
      setActiveDeleteId(blog.id)
      await deleteBlog(blog.id)
      toast.success('Blog deleted successfully.')

      const isLastItemOnPage = apiState.items.length === 1 && apiState.page > 1
      const nextPage = isLastItemOnPage ? apiState.page - 1 : apiState.page

      if (nextPage !== apiState.page) {
        apiState.setPage(nextPage)
      } else {
        await apiState.refresh()
      }
    } catch (error) {
      toast.error(error.message || 'Unable to delete blog.')
    } finally {
      setActiveDeleteId(null)
    }
  }

  return (
    <PageContainer>
      <PageHeader
        icon={FileText}
        eyebrow="Content"
        title={BLOGS_PAGE_COPY.title}
        description={BLOGS_PAGE_COPY.subtitle}
        meta={
          <PageHeaderMeta icon={FileText}>
            {apiState.pagination.total || apiState.items.length} matched posts
          </PageHeaderMeta>
        }
        actions={
          <Button icon={Plus} onClick={() => navigate('/admin/blog/add')}>
            {BLOGS_PAGE_COPY.newButtonLabel}
          </Button>
        }
      />

      <BlogsOverview isLoading={apiState.isLoading} metrics={metrics} />
      <Alert>{apiState.error}</Alert>

      <AdminDataTable
        actions={
          <AdminTableButton
            className={apiState.isLoading ? 'opacity-60' : ''}
            disabled={apiState.isLoading}
            onClick={() => apiState.refresh()}
          >
            <RefreshCcw size={14} />
            Refresh
          </AdminTableButton>
        }
        columns={blogColumns}
        data={apiState.items}
        emptyMessage="No blogs found."
        isLoading={apiState.isLoading}
        onPageChange={apiState.setPage}
        onSearchChange={(value) => {
          apiState.setPage(1)
          apiState.setSearch(value)
        }}
        pagination={apiState.pagination}
        renderRowActions={(blog) => (
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900"
              onClick={() => navigate(`/admin/blog/update/${blog.id}`)}
            >
              <Pencil size={13} />
              Edit
            </button>
            <button
              type="button"
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 text-xs font-semibold text-rose-600 transition hover:border-rose-300 hover:bg-rose-100 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-70"
              disabled={activeDeleteId === blog.id}
              onClick={() => handleDelete(blog)}
            >
              <Trash2 size={13} />
              {activeDeleteId === blog.id ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        )}
        resultLabel={resultLabel}
        rowActionsWidth="194px"
        search={apiState.search}
        searchPlaceholder={BLOGS_PAGE_COPY.searchPlaceholder}
      />
    </PageContainer>
  )
}
