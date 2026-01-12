import * as XLSX from 'xlsx'
import { CityRaw, SalaryRaw } from '@/types/database'
import { validateCities, validateSalaries, ValidationResult } from './validator'

// ==================== Excel Parser ====================

/**
 * 解析城市标准 Excel 文件
 * @param fileBuffer - Excel 文件的 Buffer
 * @returns 验证结果，包含解析后的数据或错误信息
 */
export async function parseCitiesExcel(fileBuffer: Buffer): Promise<ValidationResult> {
  try {
    const workbook = XLSX.read(fileBuffer, { type: 'buffer' })
    const sheetName = workbook.SheetNames[0]

    if (!sheetName) {
      return {
        valid: false,
        errors: [{ field: 'file', message: 'Excel 文件为空' }],
      }
    }

    const sheet = workbook.Sheets[sheetName]
    const jsonData: CityRaw[] = XLSX.utils.sheet_to_json(sheet)

    if (jsonData.length === 0) {
      return {
        valid: false,
        errors: [{ field: 'file', message: 'Excel 文件中没有数据' }],
      }
    }

    // 验证数据
    return validateCities(jsonData)
  } catch (error) {
    return {
      valid: false,
      errors: [
        {
          field: 'file',
          message: `解析 Excel 文件失败: ${error instanceof Error ? error.message : '未知错误'}`,
        },
      ],
    }
  }
}

/**
 * 解析员工工资 Excel 文件
 * @param fileBuffer - Excel 文件的 Buffer
 * @returns 验证结果，包含解析后的数据或错误信息
 */
export async function parseSalariesExcel(fileBuffer: Buffer): Promise<ValidationResult> {
  try {
    const workbook = XLSX.read(fileBuffer, { type: 'buffer' })
    const sheetName = workbook.SheetNames[0]

    if (!sheetName) {
      return {
        valid: false,
        errors: [{ field: 'file', message: 'Excel 文件为空' }],
      }
    }

    const sheet = workbook.Sheets[sheetName]
    const jsonData: SalaryRaw[] = XLSX.utils.sheet_to_json(sheet)

    if (jsonData.length === 0) {
      return {
        valid: false,
        errors: [{ field: 'file', message: 'Excel 文件中没有数据' }],
      }
    }

    // 验证数据
    return validateSalaries(jsonData)
  } catch (error) {
    return {
      valid: false,
      errors: [
        {
          field: 'file',
          message: `解析 Excel 文件失败: ${error instanceof Error ? error.message : '未知错误'}`,
        },
      ],
    }
  }
}

/**
 * 将结果数据导出为 Excel 文件
 * @param data - 结果数据数组
 * @returns Excel 文件的 Buffer
 */
export function exportResultsToExcel<T extends Record<string, any>>(data: T[]): Buffer {
  if (data.length === 0) {
    // 返回一个空的工作簿
    const workbook = XLSX.utils.book_new()
    return XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' })
  }

  const worksheet = XLSX.utils.json_to_sheet(data)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Results')

  return XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' })
}

/**
 * 从文件对象读取为 ArrayBuffer（服务端使用）
 * @param file - File 对象
 * @returns 文件内容的 Promise<ArrayBuffer>
 */
export async function fileToArrayBuffer(file: File): Promise<ArrayBuffer> {
  return await file.arrayBuffer()
}

// ==================== Utility Functions ====================

/**
 * 检查文件是否为 Excel 文件
 * @param file - File 对象
 * @returns 是否为 Excel 文件
 */
export function isExcelFile(file: File): boolean {
  const validTypes = [
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
    'application/vnd.ms-excel', // .xls
  ]
  const validExtensions = ['.xlsx', '.xls']

  const hasValidType = validTypes.includes(file.type)
  const hasValidExtension = validExtensions.some((ext) =>
    file.name.toLowerCase().endsWith(ext)
  )

  return hasValidType || hasValidExtension
}

/**
 * 获取文件大小的可读表示
 * @param bytes - 字节数
 * @returns 可读的文件大小字符串
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'

  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
}
