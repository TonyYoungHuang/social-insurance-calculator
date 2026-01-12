# 五险一金计算器 - 项目上下文管理中枢

## 项目概述

**项目名称**: 五险一金计算器 Web 应用
**项目目标**: 根据员工工资数据和城市社保标准，自动计算公司应缴纳的社保公积金费用
**部署方式**: 公开访问，无需用户认证

---

## 技术栈

| 层级 | 技术 | 说明 |
|------|------|------|
| 前端框架 | Next.js 14+ | App Router 架构 |
| UI/样式 | Tailwind CSS | 原子化 CSS 框架 |
| 数据库/后端 | Supabase | PostgreSQL + 实时 API |
| 数据处理 | XLSX / SheetJS | Excel 文件解析 |
| HTTP 客户端 | fetch / Supabase JS | 与 Supabase 交互 |

---

## 数据库设计

### 表结构

#### 1. cities (城市社保标准表)
```sql
CREATE TABLE cities (
  id SERIAL PRIMARY KEY,
  city_name TEXT NOT NULL,           -- 城市名
  year TEXT NOT NULL,                -- 年份
  base_min INTEGER NOT NULL,         -- 社保基数下限
  base_max INTEGER NOT NULL,         -- 社保基数上限
  rate FLOAT NOT NULL,               -- 综合缴纳比例 (如 0.15 表示 15%)
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

**示例数据**:
```json
{
  "city_name": "佛山",
  "year": "2024",
  "base_min": 3500,
  "base_max": 28000,
  "rate": 0.15
}
```

#### 2. salaries (员工工资表)
```sql
CREATE TABLE salaries (
  id SERIAL PRIMARY KEY,
  employee_id TEXT NOT NULL,         -- 员工工号
  employee_name TEXT NOT NULL,       -- 员工姓名
  month TEXT NOT NULL,               -- 年份月份 YYYYMM
  salary_amount INTEGER NOT NULL,    -- 工资金额（分/元，根据实际确定）
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

**示例数据**:
```json
{
  "employee_id": "E001",
  "employee_name": "张三",
  "month": "202401",
  "salary_amount": 8000
}
```

#### 3. results (计算结果表)
```sql
CREATE TABLE results (
  id SERIAL PRIMARY KEY,
  employee_name TEXT NOT NULL,       -- 员工姓名
  avg_salary FLOAT NOT NULL,         -- 年度月平均工资
  contribution_base FLOAT NOT NULL,  -- 最终缴费基数
  company_fee FLOAT NOT NULL,        -- 公司缴纳金额
  city_name TEXT NOT NULL,           -- 城市名（为未来扩展预留）
  year TEXT NOT NULL,                -- 计算年份
  created_at TIMESTAMP DEFAULT NOW()
);
```

**索引建议**:
```sql
CREATE INDEX idx_salaries_employee ON salaries(employee_name);
CREATE INDEX idx_salaries_month ON salaries(month);
CREATE INDEX idx_cities_city_year ON cities(city_name, year);
```

---

## 核心业务逻辑

### 计算函数执行流程

```
┌─────────────────────────────────────────────────────────────┐
│                    五险一金计算流程                          │
└─────────────────────────────────────────────────────────────┘

1. 读取 salaries 表全部数据
   │
2. 按 employee_name 分组
   │
3. 计算每位员工的"年度月平均工资"
   │
4. 从 cities 表获取目标城市的标准数据
   │
5. 确定每位员工的"最终缴费基数"
   │
   规则：
   ├── avg_salary < base_min  → 用 base_min
   ├── avg_salary > base_max  → 用 base_max
   └── base_min ≤ avg_salary ≤ base_max → 用 avg_salary
   │
6. 计算"公司应缴纳金额"
   │
   company_fee = contribution_base × rate
   │
7. 将结果存入 results 表
   │
   存储前清空旧结果（覆盖模式）
```

### 核心计算代码逻辑（伪代码）
```javascript
async function calculateAndStore() {
  // 1. 获取所有工资数据
  const salaries = await supabase.from('salaries').select('*')

  // 2. 按员工分组计算平均工资
  const grouped = groupBy(salaries, 'employee_name')
  const avgSalaries = {}
  for (const [name, records] of Object.entries(grouped)) {
    avgSalaries[name] = records.reduce((sum, r) => sum + r.salary_amount, 0) / records.length
  }

  // 3. 获取城市标准（当前固定佛山）
  const city = await supabase.from('cities')
    .select('*')
    .eq('city_name', '佛山')
    .order('year', { ascending: false })
    .limit(1)
    .single()

  // 4-6. 计算每位员工的结果
  const results = Object.entries(avgSalaries).map(([name, avgSalary]) => {
    const contributionBase = Math.max(city.base_min,
                              Math.min(avgSalary, city.base_max))
    const companyFee = contributionBase * city.rate

    return {
      employee_name: name,
      avg_salary: avgSalary,
      contribution_base: contributionBase,
      company_fee: companyFee,
      city_name: city.city_name,
      year: city.year
    }
  })

  // 7. 清空旧结果并存储新结果
  await supabase.from('results').delete().neq('id', 0)
  await supabase.from('results').insert(results)
}
```

---

## 前端页面设计

### 页面结构
```
/                    (主页 - 导航中心)
├── /upload          (数据上传与计算控制)
└── /results         (结果查询与展示)
```

### 1. 主页 (/)

**布局设计**:
```
┌─────────────────────────────────────────────┐
│                                             │
│           五险一金计算器                     │
│                                             │
│  ┌──────────────┐  ┌──────────────┐        │
│  │              │  │              │        │
│  │   数据上传    │  │   结果查询    │        │
│  │              │  │              │        │
│  │  上传员工工资  │  │  查看计算结果  │        │
│  │  和城市标准    │  │  数据表格展示  │        │
│  │              │  │              │        │
│  │    [进入] →   │  │    [进入] →   │        │
│  │              │  │              │        │
│  └──────────────┘  └──────────────┘        │
│                                             │
└─────────────────────────────────────────────┘
```

**功能要点**:
- 使用卡片式布局，两个主要功能入口
- 卡片支持 hover 效果
- 点击整张卡片跳转到对应页面
- Tailwind CSS 实现简洁现代的 UI

---

### 2. 上传页 (/upload)

**页面组件**:
```
┌─────────────────────────────────────────────┐
│  ← 返回首页                                  │
│                                             │
│  数据管理控制台                              │
│  ─────────────────────────────────────────  │
│                                             │
│  ┌───────────────────────────────────────┐  │
│  │  📁 上传城市标准数据 (cities)           │  │
│  │  [选择文件]  已上传: 2024-01-15        │  │
│  └───────────────────────────────────────┘  │
│                                             │
│  ┌───────────────────────────────────────┐  │
│  │  📊 上传员工工资数据 (salaries)         │  │
│  │  [选择文件]  已上传: 2024-01-15        │  │
│  └───────────────────────────────────────┘  │
│                                             │
│  ┌───────────────────────────────────────┐  │
│  │  ⚡ 执行计算并存储结果                  │  │
│  │  [开始计算]                            │  │
│  └───────────────────────────────────────┘  │
│                                             │
│  进度显示: ████████░░ 80%                   │
│  当前状态: 正在计算第 15 位员工的数据...      │
│                                             │
└─────────────────────────────────────────────┘
```

**功能要点**:
- **两个独立的上传区域**：
  - 上传城市标准 Excel → 解析后插入 cities 表
  - 上传员工工资 Excel → 解析后插入 salaries 表
- **数据验证**：
  - 检查必填字段完整性
  - 验证数据格式（月份格式、数值范围）
  - 重复数据时覆盖处理（基于唯一键）
- **计算按钮**：
  - 触发核心计算逻辑
  - 显示实时进度和加载状态
- **成功后跳转**：计算完成后自动跳转到 `/results` 并显示成功提示

---

### 3. 结果页 (/results)

**页面组件**:
```
┌─────────────────────────────────────────────┐
│  ← 返回首页          五险一金计算结果        │
│                                             │
│  🔍 [搜索员工姓名...]    📥 [导出Excel]      │
│                                             │
│  ┌─────────────────────────────────────────┐│
│  │ 员工姓名 │ 平均工资 │ 缴费基数 │ 缴纳金额 ││
│  ├─────────────────────────────────────────┤│
│  │ 张三     │ 8,000    │ 8,000    │ 1,200  ││
│  │ 李四     │ 3,000    │ 3,500    │ 525    ││
│  │ 王五     │ 35,000   │ 28,000   │ 4,200  ││
│  │ ...                                    ││
│  └─────────────────────────────────────────┘│
│                                             │
│  共 50 条记录    [< 1] 2 3 4 5 [>]          │
│                                             │
└─────────────────────────────────────────────┘
```

**功能要点**:
- **自动加载数据**：页面加载时从 results 表获取数据
- **搜索功能**：按员工姓名实时过滤
- **分页功能**：每页显示 10/20/50 条，可切换
- **导出功能**：将当前结果导出为 Excel 文件
- **排序功能**：点击表头可按列排序
- **空状态处理**：无数据时显示提示信息

---

## Excel 文件格式规范

### cities.xlsx 格式
| city_name | year | base_min | base_max | rate |
|-----------|------|----------|----------|------|
| 佛山 | 2024 | 3500 | 28000 | 0.15 |

### salaries.xlsx 格式
| employee_id | employee_name | month | salary_amount |
|-------------|---------------|-------|---------------|
| E001 | 张三 | 202401 | 8000 |
| E001 | 张三 | 202402 | 8200 |
| E002 | 李四 | 202401 | 5000 |

---

## 状态管理

### 需要管理的全局状态
```javascript
{
  // 上传状态
  uploadStatus: {
    cities: 'idle' | 'uploading' | 'success' | 'error',
    salaries: 'idle' | 'uploading' | 'success' | 'error',
    lastUploadTime: null
  },

  // 计算状态
  calculationStatus: {
    status: 'idle' | 'calculating' | 'success' | 'error',
    progress: 0,           // 0-100
    currentStep: '',       // 当前执行的步骤描述
    resultCount: 0         // 计算结果数量
  },

  // 结果数据
  results: {
    data: [],              // 原始数据
    filtered: [],          // 搜索过滤后
    pagination: {
      page: 1,
      pageSize: 10,
      total: 0
    }
  }
}
```

---

## 项目目录结构

```
15.shebao/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── page.tsx           # 主页
│   │   ├── upload/
│   │   │   └── page.tsx       # 上传页
│   │   ├── results/
│   │   │   └── page.tsx       # 结果页
│   │   ├── layout.tsx         # 根布局
│   │   └── globals.css        # 全局样式
│   │
│   ├── components/             # 可复用组件
│   │   ├── Card.tsx           # 主页卡片
│   │   ├── FileUpload.tsx     # 文件上传组件
│   │   ├── ProgressBar.tsx    # 进度条
│   │   ├── ResultsTable.tsx   # 结果表格
│   │   ├── SearchBar.tsx      # 搜索栏
│   │   └── Pagination.tsx     # 分页组件
│   │
│   ├── lib/                    # 工具函数
│   │   ├── supabase.ts        # Supabase 客户端
│   │   ├── calculator.ts      # 核心计算逻辑
│   │   ├── excelParser.ts     # Excel 解析
│   │   └── validator.ts       # 数据验证
│   │
│   ├── app/api/                # API Routes
│   │   ├── upload/
│   │   │   └── route.ts       # 上传 API
│   │   └── calculate/
│   │       └── route.ts       # 计算 API
│   │
│   └── types/                  # TypeScript 类型
│       ├── database.ts         # 数据库类型
│       └── calculator.ts       # 计算相关类型
│
├── public/                     # 静态资源
│
├── .env.local                  # 环境变量（不提交）
├── .gitignore
├── next.config.js
├── tailwind.config.js
├── package.json
├── tsconfig.json
└── README.md
```

---

## 环境变量配置

```env
# Supabase 配置
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

---

## 开发 TODO 清单

### 阶段一：项目初始化与环境搭建
- [ ] 创建 Next.js 项目（TypeScript + Tailwind CSS）
- [ ] 配置 Tailwind CSS
- [ ] 安装依赖包（supabase-js, xlsx, 等）
- [ ] 配置环境变量（.env.local）
- [ ] 设置 Supabase 客户端

### 阶段二：数据库设置
- [ ] 在 Supabase Dashboard 创建三张表（cities, salaries, results）
- [ ] 设置表的 RLS 策略（允许公开读取和写入）
- [ ] 插入测试数据（佛山城市标准 + 几条员工工资）
- [ ] 验证数据库连接

### 阶段三：核心计算逻辑
- [ ] 实现 calculator.ts 核心计算函数
- [ ] 编写单元测试验证计算逻辑
- [ ] 创建 API Route: `/api/calculate`
- [ ] 测试计算 API 端到端流程

### 阶段四：主页开发
- [ ] 创建主页 UI 布局
- [ ] 实现 Card 组件
- [ ] 添加 hover 和点击效果
- [ ] 配置路由跳转

### 阶段五：上传页开发
- [ ] 创建上传页 UI 框架
- [ ] 实现 FileUpload 组件
- [ ] 实现 Excel 解析功能（xlsx 库）
- [ ] 实现数据验证逻辑（validator.ts）
- [ ] 创建上传 API: `/api/upload`
- [ ] 实现覆盖上传逻辑
- [ ] 添加进度条和加载状态
- [ ] 实现"执行计算"按钮和 API 调用
- [ ] 计算完成后跳转和成功提示

### 阶段六：结果页开发
- [ ] 创建结果页 UI 框架
- [ ] 实现数据获取逻辑
- [ ] 实现 ResultsTable 组件
- [ ] 实现 SearchBar 搜索功能
- [ ] 实现 Pagination 分页功能
- [ ] 实现排序功能（点击表头）
- [ ] 实现导出 Excel 功能
- [ ] 添加空状态处理

### 阶段七：完善与优化
- [ ] 添加错误处理和用户友好的错误提示
- [ ] 优化移动端响应式布局
- [ ] 添加加载骨架屏
- [ ] 性能优化（避免不必要的重渲染）
- [ ] 代码重构和 TypeScript 类型完善

### 阶段八：测试与部署
- [ ] 端到端测试（完整流程测试）
- [ ] 测试数据边界情况（空数据、超大数值等）
- [ ] 部署到 Vercel
- [ ] 验证生产环境功能
- [ ] 编写 README.md 使用说明

---

## 关键技术要点

### 1. Supabase 数据操作模式
```typescript
// 读取
const { data, error } = await supabase.from('table').select('*')

// 插入
await supabase.from('table').insert([{ ... }])

// 覆盖插入（先删除再插入）
await supabase.from('table').delete().eq('key', value)
await supabase.from('table').insert([{ ... }])

// 清空表
await supabase.from('table').delete().neq('id', 0)
```

### 2. Excel 解析流程
```typescript
import * as XLSX from 'xlsx'

// 读取文件
const workbook = XLSX.read(fileBuffer, { type: 'buffer' })
const sheet = workbook.Sheets[sheetName]
const data = XLSX.utils.sheet_to_json(sheet)

// 数据映射和验证
const validated = data.map(row => validateAndTransform(row))
```

### 3. 进度跟踪实现
```typescript
// 使用 Server-Sent Events 或轮询
// API 返回 stream 或 定期更新进度状态
```

### 4. 分页搜索逻辑
```typescript
const filtered = data.filter(item =>
  item.employee_name.includes(searchTerm)
)
const paginated = filtered.slice(
  (page - 1) * pageSize,
  page * pageSize
)
```

---

## 未来扩展方向

1. **多城市支持**: 添加城市选择器，支持不同城市的计算
2. **历史记录**: 保存每次计算的结果，支持历史查询
3. **数据可视化**: 添加图表展示（总费用趋势、人均费用等）
4. **批量导入优化**: 支持更大文件的上传和流式处理
5. **用户系统**: 添加登录功能，多用户数据隔离
6. **自定义税率**: 支持灵活配置各险种比例
7. **工资条生成**: 基于计算结果生成个人工资条

---

**版本**: 1.0
**最后更新**: 2024-01-15
**状态**: 计划阶段 - 待确认
