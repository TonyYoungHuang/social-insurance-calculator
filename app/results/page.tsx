'use client'

import { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import SearchBar from '@/components/SearchBar'
import ResultsTable from '@/components/ResultsTable'
import Pagination from '@/components/Pagination'
import { Result } from '@/types/database'

type SortColumn = keyof Result

export default function ResultsPage() {
  // 数据状态
  const [allData, setAllData] = useState<Result[]>([])
  const [filteredData, setFilteredData] = useState<Result[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // 搜索状态
  const [searchTerm, setSearchTerm] = useState('')

  // 分页状态
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  // 排序状态
  const [sortColumn, setSortColumn] = useState<SortColumn>('company_fee')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc')

  // 加载数据
  useEffect(() => {
    loadResults()
  }, [])

  // 搜索过滤
  useEffect(() => {
    if (!searchTerm) {
      setFilteredData(allData)
    } else {
      const filtered = allData.filter((item) =>
        item.employee_name.toLowerCase().includes(searchTerm.toLowerCase())
      )
      setFilteredData(filtered)
    }
    // 搜索时重置到第一页
    setCurrentPage(1)
  }, [searchTerm, allData])

  // 排序数据
  const sortedData = useMemo(() => {
    const data = [...filteredData]
    data.sort((a, b) => {
      const aValue = a[sortColumn]
      const bValue = b[sortColumn]

      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return sortDirection === 'asc' ? aValue - bValue : bValue - aValue
      }

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortDirection === 'asc'
          ? aValue.localeCompare(bValue, 'zh-CN')
          : bValue.localeCompare(aValue, 'zh-CN')
      }

      return 0
    })
    return data
  }, [filteredData, sortColumn, sortDirection])

  // 分页数据
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize
    const endIndex = startIndex + pageSize
    return sortedData.slice(startIndex, endIndex)
  }, [sortedData, currentPage, pageSize])

  // 总页数
  const totalPages = Math.ceil(sortedData.length / pageSize)

  // 加载结果数据
  async function loadResults() {
    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/results')
      const result = await response.json()

      if (result.success) {
        setAllData(result.data || [])
        setFilteredData(result.data || [])
      } else {
        setError(result.message || '加载失败')
      }
    } catch (err) {
      setError('网络错误，请检查连接后重试')
    } finally {
      setLoading(false)
    }
  }

  // 处理排序
  function handleSort(column: SortColumn) {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortColumn(column)
      setSortDirection('desc')
    }
  }

  // 导出 Excel
  async function exportToExcel() {
    try {
      // 导出所有搜索后的数据，不仅仅是当前页
      const response = await fetch('/api/results/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: sortedData }),
      })

      if (!response.ok) {
        throw new Error('导出失败')
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `五险一金计算结果_${new Date().toISOString().slice(0, 10)}.xlsx`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (err) {
      alert('导出失败，请重试')
    }
  }

  // 统计信息
  const stats = useMemo(() => {
    if (sortedData.length === 0) return null

    const totalFee = sortedData.reduce((sum, item) => sum + item.company_fee, 0)
    const avgFee = totalFee / sortedData.length

    return {
      count: sortedData.length,
      totalFee,
      avgFee,
    }
  }, [sortedData])

  return (
    <main className="min-h-screen p-4">
      <div className="mx-auto max-w-6xl">
        {/* 返回链接 */}
        <Link
          href="/"
          className="mb-8 inline-flex items-center text-sm font-medium text-slate-400 hover:text-white transition-colors"
        >
          <svg
            className="mr-2 h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          返回首页
        </Link>

        {/* 页面标题 */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between fade-in">
          <div>
            <h1 className="text-4xl font-bold gradient-text">计算结果</h1>
            <p className="mt-2 text-slate-400">
              {loading ? '加载中...' : `共 ${sortedData.length} 条记录`}
            </p>
          </div>

          {/* 导出按钮 */}
          {!loading && sortedData.length > 0 && (
            <button
              type="button"
              onClick={exportToExcel}
              className="inline-flex items-center gap-2 rounded-2xl border border-violet-500/30 bg-violet-500/10 px-5 py-2.5 text-sm font-medium text-violet-400 transition-all hover:bg-violet-500/20 hover:border-violet-500/50"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              导出 Excel
            </button>
          )}
        </div>

        {/* 搜索栏 */}
        <div className="mb-6 fade-in" style={{ animationDelay: '0.1s' }}>
          <SearchBar value={searchTerm} onChange={setSearchTerm} />
        </div>

        {/* 统计信息 */}
        {stats && (
          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3 fade-in" style={{ animationDelay: '0.2s' }}>
            <div className="rounded-2xl glass border border-violet-500/30 bg-gradient-to-br from-violet-500/10 to-transparent p-5">
              <p className="text-sm text-violet-400">员工人数</p>
              <p className="mt-2 text-3xl font-bold text-white">{stats.count}</p>
            </div>
            <div className="rounded-2xl glass border border-pink-500/30 bg-gradient-to-br from-pink-500/10 to-transparent p-5">
              <p className="text-sm text-pink-400">公司总缴纳</p>
              <p className="mt-2 text-3xl font-bold text-white">
                ¥ {stats.totalFee.toFixed(2)}
              </p>
            </div>
            <div className="rounded-2xl glass border border-blue-500/30 bg-gradient-to-br from-blue-500/10 to-transparent p-5">
              <p className="text-sm text-blue-400">人均缴纳</p>
              <p className="mt-2 text-3xl font-bold text-white">
                ¥ {stats.avgFee.toFixed(2)}
              </p>
            </div>
          </div>
        )}

        {/* 错误提示 */}
        {error && (
          <div className="mb-6 rounded-2xl glass border border-red-500/30 bg-red-500/10 p-4 fade-in">
            <div className="flex items-start">
              <svg
                className="h-5 w-5 flex-shrink-0 text-red-400"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-400">加载失败</h3>
                <p className="mt-1 text-sm text-red-300">{error}</p>
                <button
                  type="button"
                  onClick={loadResults}
                  className="mt-2 text-sm font-medium text-red-400 underline hover:text-red-300"
                >
                  重新加载
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 加载状态 */}
        {loading && (
          <div className="flex min-h-[300px] items-center justify-center fade-in">
            <div className="text-center">
              <div className="mb-4 inline-block h-10 w-10 animate-spin rounded-full border-4 border-solid border-violet-600 border-r-transparent" />
              <p className="text-sm text-slate-400">正在加载数据...</p>
            </div>
          </div>
        )}

        {/* 数据表格 */}
        {!loading && (
          <>
            <ResultsTable
              data={paginatedData}
              onSort={handleSort}
              sortColumn={sortColumn}
              sortDirection={sortDirection}
            />

            {/* 分页 */}
            {sortedData.length > 0 && (
              <div className="mt-6 fade-in">
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  totalItems={sortedData.length}
                  pageSize={pageSize}
                  onPageChange={setCurrentPage}
                  onPageSizeChange={(size) => {
                    setPageSize(size)
                    setCurrentPage(1)
                  }}
                />
              </div>
            )}
          </>
        )}
      </div>
    </main>
  )
}
