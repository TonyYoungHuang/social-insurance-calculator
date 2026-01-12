// ==================== Database Types ====================

// Cities table - 城市社保标准表
export interface City {
  id?: number
  city_name: string  // 注意：Excel 文件中字段名是 city_namte (拼写错误)
  year: string
  base_min: number
  base_max: number
  rate: number
  created_at?: string
  updated_at?: string
}

// Salaries table - 员工工资表
export interface Salary {
  id?: number
  employee_id: string
  employee_name: string
  month: string  // YYYYMM format
  salary_amount: number
  created_at?: string
  updated_at?: string
}

// Results table - 计算结果表
export interface Result {
  id?: number
  employee_name: string
  avg_salary: number
  contribution_base: number
  company_fee: number
  city_name: string
  year: string
  created_at?: string
}

// ==================== Excel Raw Types ====================

// Raw data from cities.xlsx (with typo field name)
export interface CityRaw {
  id?: number
  city_namte: string  // 原始 Excel 文件中的拼写错误字段名
  year: number
  rate: number
  base_min: number
  base_max: number
}

// Raw data from salaries.xlsx
export interface SalaryRaw {
  id?: number
  employee_id: number | string
  employee_name: string
  month: number
  salary_amount: number
}

// ==================== API Types ====================

// Upload API response
export interface UploadResponse {
  success: boolean
  message: string
  count?: number
  error?: string
}

// Calculate API response
export interface CalculateResponse {
  success: boolean
  message: string
  count?: number
  results?: Result[]
  error?: string
}

// Progress status for calculation
export interface CalculationProgress {
  status: 'idle' | 'calculating' | 'success' | 'error'
  progress: number  // 0-100
  currentStep: string
  resultCount: number
}

// ==================== Component Props Types ====================

// Card component props
export interface CardProps {
  title: string
  description: string
  href: string
  icon?: React.ReactNode
}

// FileUpload component props
export interface FileUploadProps {
  title: string
  description: string
  onUpload: (file: File) => Promise<UploadResponse>
  accept?: string
  uploadStatus?: 'idle' | 'uploading' | 'calculating' | 'success' | 'error'
  lastUploadTime?: Date | null
}

// ProgressBar component props
export interface ProgressBarProps {
  progress: number  // 0-100
  status: 'idle' | 'uploading' | 'calculating' | 'success' | 'error'
  message?: string
}

// Results table props
export interface ResultsTableProps {
  data: Result[]
  onSort?: (column: keyof Result) => void
  sortColumn?: keyof Result
  sortDirection?: 'asc' | 'desc'
}

// Pagination props
export interface PaginationProps {
  currentPage: number
  totalPages: number
  totalItems: number
  pageSize: number
  onPageChange: (page: number) => void
  onPageSizeChange?: (size: number) => void
}

// Search bar props
export interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

// ==================== Utility Types ====================

// Employee grouped salary data for calculation
export interface EmployeeSalaryData {
  employee_name: string
  salaries: Salary[]
  total_amount: number
  count: number
  avg_salary: number
}

// Calculation result before storing
export interface CalculationResult {
  employee_name: string
  avg_salary: number
  contribution_base: number
  company_fee: number
  city_name: string
  year: string
}
