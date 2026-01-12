import { NextRequest, NextResponse } from 'next/server'
import { exportResultsToExcel } from '@/lib/excelParser'
import { Result } from '@/types/database'

/**
 * 导出结果 API
 *
 * POST /api/results/export
 *
 * Body:
 * - data: Result[] - 要导出的数据
 *
 * Returns:
 * - Excel file blob
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const data: Result[] = body.data || []

    if (data.length === 0) {
      return NextResponse.json(
        { error: '没有可导出的数据' },
        { status: 400 }
      )
    }

    // 转换数据格式以便导出
    const exportData = data.map((item) => ({
      '员工姓名': item.employee_name,
      '平均工资': item.avg_salary,
      '缴费基数': item.contribution_base,
      '公司缴纳金额': item.company_fee,
      '城市': item.city_name,
      '年份': item.year,
    }))

    const buffer = exportResultsToExcel(exportData)

    // 将 Buffer 转换为 Uint8Array 以兼容 NextResponse
    const uint8Array = new Uint8Array(buffer)

    return new NextResponse(uint8Array, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="results_${Date.now()}.xlsx"`,
      },
    })
  } catch (error) {
    console.error('Export error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : '导出失败' },
      { status: 500 }
    )
  }
}

// 禁用缓存
export const dynamic = 'force-dynamic'
