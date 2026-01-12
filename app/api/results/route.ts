import { NextRequest, NextResponse } from 'next/server'
import { resultsDb } from '@/lib/supabase'
import { Result } from '@/types/database'
import { exportResultsToExcel } from '@/lib/excelParser'

/**
 * 获取结果 API
 *
 * GET /api/results
 *
 * Returns:
 * - success: boolean
 * - data: Result[] - 所有结果数据
 * - message: string
 */
export async function GET() {
  try {
    const { data, error } = await resultsDb.getAll()

    if (error) {
      return NextResponse.json({
        success: false,
        message: '获取数据失败',
        error: error.message,
      }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      data: data || [],
      message: '获取成功',
    })
  } catch (error) {
    console.error('Results API error:', error)
    return NextResponse.json({
      success: false,
      message: '服务器错误',
      error: error instanceof Error ? error.message : '未知错误',
    }, { status: 500 })
  }
}

// 禁用缓存
export const dynamic = 'force-dynamic'
