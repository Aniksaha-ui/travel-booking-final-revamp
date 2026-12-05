import { clsx } from 'clsx'

/**
 * Vertical rhythm for a page: header, metrics, filters, content. Direct
 * children's own bottom margins are neutralized so spacing stays consistent.
 */
export function PageContainer({ children, className, as: Tag = 'div' }) {
  return (
    <Tag
      className={clsx(
        'app-management-page mx-auto flex w-full max-w-[1920px] flex-col gap-5 sm:gap-6 [&>*]:my-0! [&>*]:min-w-0',
        className,
      )}
    >
      {children}
    </Tag>
  )
}
