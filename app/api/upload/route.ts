import { NextRequest, NextResponse } from 'next/server'
import { citiesDb, salariesDb } from '@/lib/supabase'
import { parseCitiesExcel, parseSalariesExcel } from '@/lib/excelParser'
import { UploadResponse } from '@/types/database'

// 在服务端将 File 转换为 Buffer
async function fileToBuffer(file: File): Promise<Buffer> {
  const arrayBuffer = await file.arrayBuffer()
  return Buffer.from(arrayBuffer)
}

/**
 * 上传 API - 处理 Excel 文件上传并插入数据库
 *
 * POST /api/upload
 *
 * Body:
 * - type: 'cities' | 'salaries' - 数据类型
 * - file: File - Excel 文件
 *
 * Returns:
 * - success: boolean
 * - message: string
 * - count?: number - 插入的记录数
 * - error?: string
 */
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const type = formData.get('type') as string
    const file = formData.get('file') as File | null

    // 验证参数
    if (!type || (type !== 'cities' && type !== 'salaries')) {
      return NextResponse.json<UploadResponse>({
        success: false,
        message: '无效的数据类型',
        error: 'type 必须是 cities 或 salaries',
      }, { status: 400 })
    }

    if (!file) {
      return NextResponse.json<UploadResponse>({
        success: false,
        message: '未选择文件',
        error: '请选择要上传的 Excel 文件',
      }, { status: 400 })
    }

    // 读取文件
    const buffer = await fileToBuffer(file)

    if (type === 'cities') {
      // 解析城市数据
      const result = await parseCitiesExcel(buffer)

      if (!result.valid) {
        return NextResponse.json<UploadResponse>({
          success: false,
          message: '数据验证失败',
          error: result.errors.map(e => `第 ${e.row} 行 ${e.field}: ${e.message}`).join('; '),
        }, { status: 400 })
      }

      // 清空旧数据并插入新数据
      const { error: clearError } = await citiesDb.clear()
      if (clearError) {
        return NextResponse.json<UploadResponse>({
          success: false,
          message: '清空旧数据失败',
          error: clearError.message,
        }, { status: 500 })
      }

      const { data, error: insertError } = await citiesDb.insert(result.data!)
      if (insertError) {
        return NextResponse.json<UploadResponse>({
          success: false,
          message: '插入数据失败',
          error: insertError.message,
        }, { status: 500 })
      }

      return NextResponse.json<UploadResponse>({
        success: true,
        message: '城市数据上传成功',
        count: data?.length || 0,
      })
    } else {
      // 解析工资数据
      const result = await parseSalariesExcel(buffer)

      if (!result.valid) {
        return NextResponse.json<UploadResponse>({
          success: false,
          message: '数据验证失败',
          error: result.errors.map(e => `第 ${e.row} 行 ${e.field}: ${e.message}`).join('; '),
        }, { status: 400 })
      }

      // 清空旧数据并插入新数据
      const { error: clearError } = await salariesDb.clear()
      if (clearError) {
        return NextResponse.json<UploadResponse>({
          success: false,
          message: '清空旧数据失败',
          error: clearError.message,
        }, { status: 500 })
      }

      const { data, error: insertError } = await salariesDb.insert(result.data!)
      if (insertError) {
        return NextResponse.json<UploadResponse>({
          success: false,
          message: '插入数据失败',
          error: insertError.message,
        }, { status: 500 })
      }

      return NextResponse.json<UploadResponse>({
        success: true,
        message: '工资数据上传成功',
        count: data?.length || 0,
      })
    }
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json<UploadResponse>({
      success: false,
      message: '服务器错误',
      error: error instanceof Error ? error.message : '未知错误',
    }, { status: 500 })
  }
}

// 禁用缓存，确保每次请求都处理
export const dynamic = 'force-dynamic'
