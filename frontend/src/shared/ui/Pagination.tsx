import { Button } from './Button'

export function Pagination({
  page,
  totalPages,
  totalItems,
  pageSize,
  onPage,
}: {
  /** zero-based */
  page: number
  totalPages: number
  totalItems: number
  pageSize: number
  onPage: (page: number) => void
}) {
  if (totalItems === 0) return null
  const from = page * pageSize + 1
  const to = Math.min(totalItems, (page + 1) * pageSize)
  return (
    <nav className="pager" aria-label="Pagination">
      <span>
        {from}–{to} of {totalItems}
      </span>
      <span className="spacer" />
      <Button size="sm" icon="chevronLeft" onClick={() => onPage(page - 1)} disabled={page <= 0} aria-label="Previous page" />
      <span aria-current="page">
        Page {page + 1} of {Math.max(totalPages, 1)}
      </span>
      <Button size="sm" icon="chevronRight" onClick={() => onPage(page + 1)} disabled={page + 1 >= totalPages} aria-label="Next page" />
    </nav>
  )
}
