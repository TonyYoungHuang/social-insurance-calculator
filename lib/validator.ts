import { CityRaw, SalaryRaw, City, Salary } from '@/types/database'

// ==================== Validation Error Types ====================

export interface ValidationError {
  field: string
  message: string
  row?: number
}

export interface ValidationResult {
  valid: boolean
  errors: ValidationError[]
  data?: any[]
}

// ==================== Cities Validation ====================

export function validateCityRow(row: CityRaw, rowIndex: number): ValidationError[] {
  const errors: ValidationError[] = []

  // 检查必填字段
  if (!row.city_namte || typeof row.city_namte !== 'string') {
    errors.push({
      field: 'city_name',
      message: '城市名称不能为空',
      row: rowIndex,
    })
  }

  if (!row.year || typeof row.year !== 'number') {
    errors.push({
      field: 'year',
      message: '年份不能为空且必须为数字',
      row: rowIndex,
    })
  } else if (row.year < 2000 || row.year > 2100) {
    errors.push({
      field: 'year',
      message: '年份必须在 2000-2100 之间',
      row: rowIndex,
    })
  }

  if (row.base_min === undefined || row.base_min === null) {
    errors.push({
      field: 'base_min',
      message: '社保基数下限不能为空',
      row: rowIndex,
    })
  } else if (typeof row.base_min !== 'number' || row.base_min <= 0) {
    errors.push({
      field: 'base_min',
      message: '社保基数下限必须为正数',
      row: rowIndex,
    })
  }

  if (row.base_max === undefined || row.base_max === null) {
    errors.push({
      field: 'base_max',
      message: '社保基数上限不能为空',
      row: rowIndex,
    })
  } else if (typeof row.base_max !== 'number' || row.base_max <= 0) {
    errors.push({
      field: 'base_max',
      message: '社保基数上限必须为正数',
      row: rowIndex,
    })
  }

  // 检查 base_max >= base_min
  if (
    typeof row.base_min === 'number' &&
    typeof row.base_max === 'number' &&
    row.base_max < row.base_min
  ) {
    errors.push({
      field: 'base_max',
      message: '社保基数上限必须大于或等于下限',
      row: rowIndex,
    })
  }

  if (row.rate === undefined || row.rate === null) {
    errors.push({
      field: 'rate',
      message: '缴纳比例不能为空',
      row: rowIndex,
    })
  } else if (typeof row.rate !== 'number' || row.rate <= 0 || row.rate > 1) {
    errors.push({
      field: 'rate',
      message: '缴纳比例必须在 0-1 之间',
      row: rowIndex,
    })
  }

  return errors
}

export function transformCityRow(raw: CityRaw): City {
  return {
    city_name: raw.city_namte, // 修正字段名拼写错误
    year: String(raw.year),
    base_min: Number(raw.base_min),
    base_max: Number(raw.base_max),
    rate: Number(raw.rate),
  }
}

// ==================== Salaries Validation ====================

export function validateSalaryRow(row: SalaryRaw, rowIndex: number): ValidationError[] {
  const errors: ValidationError[] = []

  // 检查 employee_id
  if (!row.employee_id && row.employee_id !== 0) {
    errors.push({
      field: 'employee_id',
      message: '员工工号不能为空',
      row: rowIndex,
    })
  } else {
    const empId = String(row.employee_id)
    if (!/^\d{3,6}$/.test(empId)) {
      errors.push({
        field: 'employee_id',
        message: '员工工号必须为3-6位数字',
        row: rowIndex,
      })
    }
  }

  // 检查 employee_name
  if (!row.employee_name || typeof row.employee_name !== 'string') {
    errors.push({
      field: 'employee_name',
      message: '员工姓名不能为空',
      row: rowIndex,
    })
  } else if (row.employee_name.trim().length === 0) {
    errors.push({
      field: 'employee_name',
      message: '员工姓名不能为空字符串',
      row: rowIndex,
    })
  }

  // 检查 month (YYYYMM 格式)
  if (!row.month && row.month !== 0) {
    errors.push({
      field: 'month',
      message: '月份不能为空',
      row: rowIndex,
    })
  } else {
    const month = String(row.month)
    if (!/^\d{6}$/.test(month)) {
      errors.push({
        field: 'month',
        message: '月份格式必须为 YYYYMM (6位数字)',
        row: rowIndex,
      })
    } else {
      // 验证月份有效性
      const year = parseInt(month.substring(0, 4))
      const mon = parseInt(month.substring(4, 6))
      if (year < 2000 || year > 2100) {
        errors.push({
          field: 'month',
          message: '年份必须在 2000-2100 之间',
          row: rowIndex,
        })
      }
      if (mon < 1 || mon > 12) {
        errors.push({
          field: 'month',
          message: '月份必须在 01-12 之间',
          row: rowIndex,
        })
      }
    }
  }

  // 检查 salary_amount
  if (row.salary_amount === undefined || row.salary_amount === null) {
    errors.push({
      field: 'salary_amount',
      message: '工资金额不能为空',
      row: rowIndex,
    })
  } else if (typeof row.salary_amount !== 'number' || row.salary_amount <= 0) {
    errors.push({
      field: 'salary_amount',
      message: '工资金额必须为正数',
      row: rowIndex,
    })
  } else if (row.salary_amount > 10000000) {
    errors.push({
      field: 'salary_amount',
      message: '工资金额超出合理范围',
      row: rowIndex,
    })
  }

  return errors
}

export function transformSalaryRow(raw: SalaryRaw): Salary {
  // 确保 employee_id 为4位数字字符串（补前导零）
  const empId = String(raw.employee_id).padStart(4, '0')

  return {
    employee_id: empId,
    employee_name: String(raw.employee_name).trim(),
    month: String(raw.month), // 保持 YYYYMM 格式
    salary_amount: Number(raw.salary_amount),
  }
}

// ==================== Batch Validation ====================

export function validateCities(rawData: CityRaw[]): ValidationResult {
  const allErrors: ValidationError[] = []
  const validData: City[] = []

  rawData.forEach((row, index) => {
    const errors = validateCityRow(row, index + 2) // +2 因为 Excel 从第2行开始
    if (errors.length > 0) {
      allErrors.push(...errors)
    } else {
      validData.push(transformCityRow(row))
    }
  })

  return {
    valid: allErrors.length === 0,
    errors: allErrors,
    data: validData,
  }
}

export function validateSalaries(rawData: SalaryRaw[]): ValidationResult {
  const allErrors: ValidationError[] = []
  const validData: Salary[] = []

  rawData.forEach((row, index) => {
    const errors = validateSalaryRow(row, index + 2) // +2 因为 Excel 从第2行开始
    if (errors.length > 0) {
      allErrors.push(...errors)
    } else {
      validData.push(transformSalaryRow(row))
    }
  })

  return {
    valid: allErrors.length === 0,
    errors: allErrors,
    data: validData,
  }
}

// ==================== Utility Functions ====================

/**
 * 格式化验证错误为可读消息
 */
export function formatValidationErrors(errors: ValidationError[]): string {
  if (errors.length === 0) return ''

  const groupedByRow = errors.reduce((acc, error) => {
    const key = error.row ? `第 ${error.row} 行` : '总体'
    if (!acc[key]) {
      acc[key] = []
    }
    acc[key].push(`${error.field}: ${error.message}`)
    return acc
  }, {} as Record<string, string[]>)

  return Object.entries(groupedByRow)
    .map(([row, messages]) => `${row}\n  - ${messages.join('\n  - ')}`)
    .join('\n')
}
