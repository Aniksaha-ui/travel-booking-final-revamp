import { BLOGS_EMPTY_STATE } from '../constants/blogs.constants'
import { formatBlogStatusLabel, getBlogStatusToneClassName } from '../utils/blogsUtils'

const renderCover = (blog) => {
  if (!blog.coverImage) {
    return (
      <div className="flex h-14 w-20 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-500">
        No cover
      </div>
    )
  }

  return (
    <div className="h-14 w-20 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
      <img alt={blog.title} className="h-full w-full object-cover" loading="lazy" src={blog.coverImage} />
    </div>
  )
}

export const blogColumns = [
  {
    id: 'coverImage',
    label: 'Cover',
    render: renderCover,
    sortable: false,
    width: '108px',
  },
  {
    accessor: 'title',
    id: 'title',
    label: 'Title',
    render: (blog) => (
      <div className="space-y-1">
        <div className="font-semibold text-slate-900">{blog.title}</div>
        <div className="text-xs text-slate-500">{blog.slug || BLOGS_EMPTY_STATE.noSlug}</div>
        <div className="line-clamp-2 text-xs leading-5 text-slate-500">{blog.metaDescription}</div>
      </div>
    ),
    width: '34%',
  },
  {
    accessor: 'author',
    id: 'author',
    label: 'Author',
    render: (blog) => <span className="text-sm text-slate-700">{blog.author}</span>,
    width: '15%',
  },
  {
    accessor: 'publishDateLabel',
    id: 'publishDate',
    label: 'Publish Date',
    render: (blog) => <span className="text-sm text-slate-700">{blog.publishDateLabel}</span>,
    width: '14%',
  },
  {
    accessor: 'componentCountLabel',
    id: 'componentCount',
    label: 'Builder Blocks',
    render: (blog) => <span className="text-sm text-slate-500">{blog.componentCountLabel}</span>,
    width: '12%',
  },
  {
    accessor: 'status',
    id: 'status',
    label: 'Status',
    render: (blog) => (
      <span
        className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold ${getBlogStatusToneClassName(
          blog.status,
        )}`}
      >
        {formatBlogStatusLabel(blog.status)}
      </span>
    ),
    width: '12%',
  },
]
