import React from "react"

interface PaginationProps {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: PaginationProps) {
  const pages = []

  for (let i = 1; i <= totalPages; i++) {
    if (
      i === 1 ||
      i === totalPages ||
      (i >= currentPage - 1 && i <= currentPage + 1)
    ) {
      pages.push(i)
    }
  }

  return (
    <div className="flex gap-2 justify-center items-center">
      <button
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
        className="px-3 py-2 border rounded disabled:opacity-50"
      >
        Previous
      </button>

      {pages.map((page, index) => {
        const prevPage = pages[index - 1]
        return (
          <React.Fragment key={page}>
            {prevPage && page - prevPage > 1 && <span>...</span>}
            <button
              onClick={() => onPageChange(page)}
              className={`px-3 py-2 border rounded ${
                page === currentPage
                  ? "bg-slate-900 text-white"
                  : "hover:bg-slate-100"
              }`}
            >
              {page}
            </button>
          </React.Fragment>
        )
      })}

      <button
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        className="px-3 py-2 border rounded disabled:opacity-50"
      >
        Next
      </button>
    </div>
  )
}
