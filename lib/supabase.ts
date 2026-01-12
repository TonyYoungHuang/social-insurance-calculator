import { createClient, SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

// 延迟创建客户端，直到运行时
let supabaseInstance: SupabaseClient | null = null

function getSupabaseClient(): SupabaseClient {
  if (!supabaseInstance) {
    if (!supabaseUrl || !supabaseAnonKey) {
      throw new Error(
        'Missing Supabase environment variables. Please check your .env.local file.'
      )
    }
    supabaseInstance = createClient(supabaseUrl, supabaseAnonKey)
  }
  return supabaseInstance
}

// 导出 getter 函数而不是直接导出实例
export { getSupabaseClient as getSupabase }

// 为了向后兼容，也导出一个 getter
export const supabase = new Proxy({} as SupabaseClient, {
  get(_target, prop) {
    return getSupabaseClient()[prop as keyof SupabaseClient]
  },
})

// ==================== Database Operations Helpers ====================

// Cities table operations
export const citiesDb = {
  // 获取所有城市数据
  getAll: async () => {
    const { data, error } = await getSupabaseClient()
      .from('cities')
      .select('*')
      .order('year', { ascending: false })
    return { data, error }
  },

  // 根据城市名获取数据
  getByCity: async (cityName: string) => {
    const { data, error } = await getSupabaseClient()
      .from('cities')
      .select('*')
      .eq('city_name', cityName)
      .order('year', { ascending: false })
      .limit(1)
      .single()
    return { data, error }
  },

  // 插入城市数据
  insert: async (cities: any[]) => {
    const { data, error } = await getSupabaseClient()
      .from('cities')
      .insert(cities)
      .select()
    return { data, error }
  },

  // 清空城市数据
  clear: async () => {
    const { error } = await getSupabaseClient()
      .from('cities')
      .delete()
      .neq('id', 0)
    return { error }
  },
}

// Salaries table operations
export const salariesDb = {
  // 获取所有工资数据
  getAll: async () => {
    const { data, error } = await getSupabaseClient()
      .from('salaries')
      .select('*')
      .order('month', { ascending: true })
    return { data, error }
  },

  // 按员工分组获取数据
  getByEmployee: async (employeeName: string) => {
    const { data, error } = await getSupabaseClient()
      .from('salaries')
      .select('*')
      .eq('employee_name', employeeName)
      .order('month', { ascending: true })
    return { data, error }
  },

  // 插入工资数据
  insert: async (salaries: any[]) => {
    const { data, error } = await getSupabaseClient()
      .from('salaries')
      .insert(salaries)
      .select()
    return { data, error }
  },

  // 清空工资数据
  clear: async () => {
    const { error } = await getSupabaseClient()
      .from('salaries')
      .delete()
      .neq('id', 0)
    return { error }
  },
}

// Results table operations
export const resultsDb = {
  // 获取所有结果
  getAll: async () => {
    const { data, error } = await getSupabaseClient()
      .from('results')
      .select('*')
      .order('company_fee', { ascending: false })
    return { data, error }
  },

  // 分页获取结果
  getPaged: async (page: number = 1, pageSize: number = 10) => {
    const from = (page - 1) * pageSize
    const to = from + pageSize - 1

    const { data, error, count } = await getSupabaseClient()
      .from('results')
      .select('*', { count: 'exact' })
      .order('company_fee', { ascending: false })
      .range(from, to)

    return { data, error, count }
  },

  // 搜索结果
  search: async (searchTerm: string) => {
    const { data, error } = await getSupabaseClient()
      .from('results')
      .select('*')
      .ilike('employee_name', `%${searchTerm}%`)
      .order('company_fee', { ascending: false })
    return { data, error }
  },

  // 插入结果
  insert: async (results: any[]) => {
    const { data, error } = await getSupabaseClient()
      .from('results')
      .insert(results)
      .select()
    return { data, error }
  },

  // 清空结果
  clear: async () => {
    const { error } = await getSupabaseClient()
      .from('results')
      .delete()
      .neq('id', 0)
    return { error }
  },

  // 获取统计信息
  getStats: async () => {
    const { data, error } = await getSupabaseClient()
      .from('results')
      .select('company_fee')

    if (error || !data) {
      return { stats: null, error }
    }

    const totalFee = data.reduce((sum, r) => sum + (r.company_fee || 0), 0)
    const avgFee = totalFee / data.length
    const count = data.length

    return {
      stats: { totalFee, avgFee, count },
      error: null,
    }
  },
}
