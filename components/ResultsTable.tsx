'use client'

import { ResultsTableProps, Result } from '@/types/database'

/**
 * 格式化金额显示
 */
function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

export default function ResultsTable({
  data,
  onSort,
  sortColumn,
  sortDirection,
}: ResultsTableProps) {
  // 表头定义
  const headers: { key: keyof Result; label: string; align?: 'left' | 'right' | 'center' }[] = [
    { key: 'employee_name', label: '员工姓名', align: 'left' },
    { key: 'avg_salary', label: '平均工资', align: 'right' },
    { key: 'contribution_base', label: '缴费基数', align: 'right' },
    { key: 'company_fee', label: '公司缴纳金额', align: 'right' },
    { key: 'city_name', label: '城市', align: 'center' },
    { key: 'year', label: '年份', align: 'center' },
  ]

  // 处理排序
  const handleSort = (column: keyof Result) => {
    if (onSort) {
      onSort(column)
    }
  }

  // 排序图标
  const SortIcon = ({ column }: { column: keyof Result }) => {
    if (sortColumn !== column) {
      return (
        <svg className="h-4 w-4 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
        </svg>
      )
    }

    return sortDirection === 'asc' ? (
      <svg className="h-4 w-4 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m4 4l4-4m4 4v12" />
      </svg>
    ) : (
      <svg className="h-4 w-4 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h9m5-4v12m0 0l-4-4m4 4l4-4" />
      </svg>
    )
  }

  // 空状态
  if (data.length === 0) {
    return (
      <div className="flex min-h-[300px] items-center justify-center rounded-3xl glass border border-slate-700/50">
        <div className="text-center">
          <svg
            className="mx-auto h-16 w-16 text-slate-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          <p className="mt-4 text-sm font-medium text-slate-400">暂无数据</p>
          <p className="mt-1 text-sm text-slate-500">请先上传数据并执行计算</p>
        </div>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-3xl glass border border-slate-700/50">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-800">
          <thead>
            <tr className="border-b border-slate-700/50">
              {headers.map((header) => (
                <th
                  key={header.key}
                  scope="col"
                  className={`px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400 ${
                    header.align === 'right' ? 'text-right' : header.align === 'center' ? 'text-center' : 'text-left'
                  }`}
                >
                  {onSort ? (
                    <button
                      type="button"
                      onClick={() => handleSort(header.key)}
                      className="group inline-flex items-center gap-2 transition-colors hover:text-violet-400"
                    >
                      {header.label}
                      <SortIcon column={header.key} />
                    </button>
                  ) : (
                    header.label
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {data.map((row, index) => (
              <tr key={row.id || index} className="transition-colors hover:bg-slate-800/30">
                <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-white">
                  {row.employee_name}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-right text-sm text-slate-400">
                  ¥ {formatCurrency(row.avg_salary)}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-right text-sm text-slate-400">
                  ¥ {formatCurrency(row.contribution_base)}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-semibold bg-gradient-to-r from-violet-600/20 to-pink-600/20">
                  <span className="bg-gradient-to-r from-violet-400 to-pink-400 bg-clip-text text-transparent">
                    ¥ {formatCurrency(row.company_fee)}
                  </span>
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-center text-sm text-slate-400">
                  {row.city_name}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-center text-sm text-slate-400">
                  {row.year}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
