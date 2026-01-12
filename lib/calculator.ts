import { citiesDb, salariesDb, resultsDb } from './supabase'
import { City, Salary, Result, CalculationResult, EmployeeSalaryData } from '@/types/database'

// ==================== Core Calculation Logic ====================

/**
 * 五险一金计算核心函数
 * @param cityName - 城市名称（默认为"佛山"）
 * @returns 计算结果统计信息
 */
export async function calculateAndStoreResults(
  cityName: string = '佛山'
): Promise<{ success: boolean; message: string; count: number; error?: string }> {
  try {
    // ==================== 步骤 1: 获取所有工资数据 ====================
    const { data: allSalaries, error: salariesError } = await salariesDb.getAll()

    if (salariesError) {
      return {
        success: false,
        message: '获取工资数据失败',
        count: 0,
        error: salariesError.message,
      }
    }

    if (!allSalaries || allSalaries.length === 0) {
      return {
        success: false,
        message: '没有工资数据可供计算',
        count: 0,
      }
    }

    // ==================== 步骤 2: 按员工分组计算平均工资 ====================
    const employeeGroups = groupSalariesByEmployee(allSalaries as Salary[])
    const avgSalaries = calculateAverageSalaries(employeeGroups)

    // ==================== 步骤 3: 获取城市标准数据 ====================
    const { data: cityData, error: cityError } = await citiesDb.getByCity(cityName)

    if (cityError || !cityData) {
      return {
        success: false,
        message: `获取 ${cityName} 的城市标准失败`,
        count: 0,
        error: cityError?.message || '未找到城市数据',
      }
    }

    const city = cityData as City

    // ==================== 步骤 4-6: 计算每位员工的结果 ====================
    const results: CalculationResult[] = []

    for (const [employeeName, avgSalary] of Object.entries(avgSalaries)) {
      // 确定缴费基数
      const contributionBase = calculateContributionBase(
        avgSalary,
        city.base_min,
        city.base_max
      )

      // 计算公司应缴金额
      const companyFee = contributionBase * city.rate

      results.push({
        employee_name: employeeName,
        avg_salary: avgSalary,
        contribution_base: contributionBase,
        company_fee: companyFee,
        city_name: city.city_name,
        year: city.year,
      })
    }

    // ==================== 步骤 7: 存储结果 ====================
    // 先清空旧结果
    const { error: clearError } = await resultsDb.clear()

    if (clearError) {
      return {
        success: false,
        message: '清空旧结果失败',
        count: 0,
        error: clearError.message,
      }
    }

    // 插入新结果
    const { error: insertError } = await resultsDb.insert(results)

    if (insertError) {
      return {
        success: false,
        message: '存储计算结果失败',
        count: 0,
        error: insertError.message,
      }
    }

    return {
      success: true,
      message: '计算完成',
      count: results.length,
    }
  } catch (error) {
    return {
      success: false,
      message: '计算过程发生错误',
      count: 0,
      error: error instanceof Error ? error.message : '未知错误',
    }
  }
}

// ==================== Helper Functions ====================

/**
 * 按员工姓名分组工资数据
 * @param salaries - 工资数据数组
 * @returns 按员工分组的数据
 */
function groupSalariesByEmployee(salaries: Salary[]): Map<string, Salary[]> {
  const groups = new Map<string, Salary[]>()

  for (const salary of salaries) {
    const name = salary.employee_name
    if (!groups.has(name)) {
      groups.set(name, [])
    }
    groups.get(name)!.push(salary)
  }

  return groups
}

/**
 * 计算每位员工的月平均工资
 * @param groups - 按员工分组的工资数据
 * @returns 员工姓名 -> 平均工资的映射
 */
function calculateAverageSalaries(groups: Map<string, Salary[]>): Record<string, number> {
  const avgSalaries: Record<string, number> = {}

  for (const [employeeName, salaryList] of groups.entries()) {
    const total = salaryList.reduce((sum, s) => sum + s.salary_amount, 0)
    const avg = total / salaryList.length
    avgSalaries[employeeName] = Math.round(avg * 100) / 100 // 保留两位小数
  }

  return avgSalaries
}

/**
 * 计算缴费基数
 * 规则：低于下限用下限，高于上限用上限，在中间则用平均工资本身
 * @param avgSalary - 月平均工资
 * @param baseMin - 社保基数下限
 * @param baseMax - 社保基数上限
 * @returns 最终缴费基数
 */
function calculateContributionBase(
  avgSalary: number,
  baseMin: number,
  baseMax: number
): number {
  if (avgSalary < baseMin) {
    return baseMin
  }
  if (avgSalary > baseMax) {
    return baseMax
  }
  return avgSalary
}

// ==================== Utility Functions ====================

/**
 * 获取计算进度信息（用于前端显示）
 * @returns 当前计算状态
 */
export function getCalculationProgress() {
  // 这里可以扩展为从数据库或缓存中获取实时进度
  return {
    status: 'idle' as const,
    progress: 0,
    currentStep: '',
    resultCount: 0,
  }
}

/**
 * 格式化金额显示
 * @param amount - 金额数值
 * @returns 格式化后的金额字符串（带千分位）
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

/**
 * 验证计算所需的输入数据是否完整
 * @returns 验证结果
 */
export async function validateCalculationInput(): Promise<{
  valid: boolean
  message: string
}> {
  // 检查是否有工资数据
  const { data: salaries, error: salariesError } = await salariesDb.getAll()

  if (salariesError) {
    return {
      valid: false,
      message: '无法读取工资数据',
    }
  }

  if (!salaries || salaries.length === 0) {
    return {
      valid: false,
      message: '请先上传员工工资数据',
    }
  }

  // 检查是否有城市标准
  const { data: cities, error: citiesError } = await citiesDb.getAll()

  if (citiesError) {
    return {
      valid: false,
      message: '无法读取城市标准数据',
    }
  }

  if (!cities || cities.length === 0) {
    return {
      valid: false,
      message: '请先上传城市标准数据',
    }
  }

  return {
    valid: true,
    message: '数据验证通过',
  }
}
