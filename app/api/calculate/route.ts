import { NextRequest, NextResponse } from 'next/server'
import { calculateAndStoreResults } from '@/lib/calculator'
import { CalculateResponse } from '@/types/database'

/**
 * 计算 API - 执行五险一金计算并存储结果
 *
 * POST /api/calculate
 *
 * Body (optional):
 * - cityName?: string - 城市名称（默认为"佛山"）
 *
 * Returns:
 * - success: boolean
 * - message: string
 * - count?: number - 计算的员工数量
 * - error?: string
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}))
    const cityName = (body.cityName as string) || '佛山'

    const result = await calculateAndStoreResults(cityName)

    if (result.success) {
      return NextResponse.json<CalculateResponse>({
        success: true,
        message: result.message,
        count: result.count,
      })
    } else {
      return NextResponse.json<CalculateResponse>({
        success: false,
        message: result.message,
        error: result.error,
      }, { status: 400 })
    }
  } catch (error) {
    console.error('Calculate error:', error)
    return NextResponse.json<CalculateResponse>({
      success: false,
      message: '服务器错误',
      error: error instanceof Error ? error.message : '未知错误',
    }, { status: 500 })
  }
}

// 禁用缓存
export const dynamic = 'force-dynamic'
