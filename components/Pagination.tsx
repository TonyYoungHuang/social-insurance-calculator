'use client'

import { PaginationProps } from '@/types/database'

export default function Pagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: PaginationProps) {
  // 生成页码数组
  const getPageNumbers = () => {
    const pages: (number | string)[] = []
    const maxVisible = 5

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i)
      }
    } else {
      if (currentPage <= 3) {
        pages.push(1, 2, 3, 4, '...', totalPages)
      } else if (currentPage >= totalPages - 2) {
        pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages)
      } else {
        pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages)
      }
    }

    return pages
  }

  if (totalPages <= 1) {
    return null
  }

  return (
    <div className="flex flex-col items-center justify-between gap-4 rounded-2xl glass p-4 sm:flex-row">
      {/* 每页显示数量选择器 */}
      {onPageSizeChange && (
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <span>每页显示</span>
          <select
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="rounded-xl border border-slate-700 bg-slate-800/50 px-3 py-1.5 text-sm text-white focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
          >
            <option value={10}>10 条</option>
            <option value={20}>20 条</option>
            <option value={50}>50 条</option>
          </select>
          <span>
            共 <span className="font-medium text-white">{totalItems}</span> 条记录
          </span>
        </div>
      )}

      {/* 分页按钮 */}
      <div className="flex items-center gap-1">
        {/* 上一页 */}
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="rounded-xl border border-slate-700 bg-slate-800/50 px-3 py-1.5 text-sm font-medium text-slate-300 transition-all hover:bg-slate-700/50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        {/* 页码 */}
        {getPageNumbers().map((page, index) => (
          <button
            key={index}
            type="button"
            onClick={() => typeof page === 'number' && onPageChange(page)}
            disabled={typeof page !== 'number'}
            className={`min-w-[2.5rem] rounded-xl border px-3 py-1.5 text-sm font-medium transition-all ${
              page === currentPage
                ? 'border-violet-500 bg-gradient-to-r from-violet-600 to-pink-600 text-white shadow-lg shadow-violet-500/30'
                : 'border-slate-700 bg-slate-800/50 text-slate-300 hover:bg-slate-700/50 disabled:cursor-not-allowed disabled:opacity-50'
            }`}
          >
            {page}
          </button>
        ))}

        {/* 下一页 */}
        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="rounded-xl border border-slate-700 bg-slate-800/50 px-3 py-1.5 text-sm font-medium text-slate-300 transition-all hover:bg-slate-700/50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* 页面信息 */}
      <div className="text-sm text-slate-400">
        第 <span className="font-medium text-white">{currentPage}</span> /{' '}
        <span className="font-medium text-white">{totalPages}</span> 页
      </div>
    </div>
  )
}
