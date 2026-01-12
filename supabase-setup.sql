-- ============================================
-- 五险一金计算器 - Supabase 数据库设置脚本
-- ============================================
-- 请在 Supabase Dashboard 的 SQL Editor 中执行此脚本
-- ============================================

-- 1. 创建 cities 表 (城市社保标准表)
CREATE TABLE IF NOT EXISTS cities (
  id SERIAL PRIMARY KEY,
  city_name TEXT NOT NULL,
  year TEXT NOT NULL,
  base_min INTEGER NOT NULL,
  base_max INTEGER NOT NULL,
  rate FLOAT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 2. 创建 salaries 表 (员工工资表)
CREATE TABLE IF NOT EXISTS salaries (
  id SERIAL PRIMARY KEY,
  employee_id TEXT NOT NULL,
  employee_name TEXT NOT NULL,
  month TEXT NOT NULL,
  salary_amount INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 3. 创建 results 表 (计算结果表)
CREATE TABLE IF NOT EXISTS results (
  id SERIAL PRIMARY KEY,
  employee_name TEXT NOT NULL,
  avg_salary FLOAT NOT NULL,
  contribution_base FLOAT NOT NULL,
  company_fee FLOAT NOT NULL,
  city_name TEXT NOT NULL,
  year TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- ============================================
-- 创建索引以优化查询性能
-- ============================================

-- salaries 表索引
CREATE INDEX IF NOT EXISTS idx_salaries_employee ON salaries(employee_name);
CREATE INDEX IF NOT EXISTS idx_salaries_month ON salaries(month);

-- cities 表索引
CREATE INDEX IF NOT EXISTS idx_cities_city_year ON cities(city_name, year);

-- results 表索引
CREATE INDEX IF NOT EXISTS idx_results_employee ON results(employee_name);
CREATE INDEX IF NOT EXISTS idx_results_city_year ON results(city_name, year);

-- ============================================
-- 设置 RLS (Row Level Security) 策略
-- ============================================

-- 先删除已存在的策略（如果存在）
DROP POLICY IF EXISTS "Allow public read access on cities" ON cities;
DROP POLICY IF EXISTS "Allow public insert access on cities" ON cities;
DROP POLICY IF EXISTS "Allow public update access on cities" ON cities;
DROP POLICY IF EXISTS "Allow public delete access on cities" ON cities;

DROP POLICY IF EXISTS "Allow public read access on salaries" ON salaries;
DROP POLICY IF EXISTS "Allow public insert access on salaries" ON salaries;
DROP POLICY IF EXISTS "Allow public update access on salaries" ON salaries;
DROP POLICY IF EXISTS "Allow public delete access on salaries" ON salaries;

DROP POLICY IF EXISTS "Allow public read access on results" ON results;
DROP POLICY IF EXISTS "Allow public insert access on results" ON results;
DROP POLICY IF EXISTS "Allow public update access on results" ON results;
DROP POLICY IF EXISTS "Allow public delete access on results" ON results;

-- 启用 RLS
ALTER TABLE cities ENABLE ROW LEVEL SECURITY;
ALTER TABLE salaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE results ENABLE ROW LEVEL SECURITY;

-- 允许公开读写（适用于公开访问的应用）
-- cities 表策略
CREATE POLICY "Allow public read access on cities"
  ON cities FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow public insert access on cities"
  ON cities FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow public update access on cities"
  ON cities FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete access on cities"
  ON cities FOR DELETE
  TO anon
  USING (true);

-- salaries 表策略
CREATE POLICY "Allow public read access on salaries"
  ON salaries FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow public insert access on salaries"
  ON salaries FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow public update access on salaries"
  ON salaries FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete access on salaries"
  ON salaries FOR DELETE
  TO anon
  USING (true);

-- results 表策略
CREATE POLICY "Allow public read access on results"
  ON results FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow public insert access on results"
  ON results FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow public update access on results"
  ON results FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete access on results"
  ON results FOR DELETE
  TO anon
  USING (true);

-- ============================================
-- 插入测试数据 (佛山 2024)
-- ============================================

INSERT INTO cities (city_name, year, base_min, base_max, rate)
VALUES ('佛山', '2024', 4546, 26421, 0.14)
ON CONFLICT DO NOTHING;

-- ============================================
-- 验证设置
-- ============================================

-- 查看测试数据（Supabase SQL Editor 使用标准 SQL，不支持 \d 命令）
SELECT * FROM cities;

-- 完成！
SELECT 'Database setup completed successfully!' AS status;
