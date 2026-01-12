import Card from '@/components/Card'

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4">
      {/* 页面标题 */}
      <div className="mb-16 text-center fade-in">
        <h1 className="mb-4 text-5xl font-bold sm:text-6xl lg:text-7xl">
          <span className="gradient-text">五险一金</span>
          <br />
          <span className="text-white">计算器</span>
        </h1>
        <p className="text-lg text-slate-400 max-w-md mx-auto">
          根据员工工资数据和城市社保标准，自动计算公司应缴纳费用
        </p>
      </div>

      {/* 功能卡片 */}
      <div className="flex flex-col gap-8 sm:flex-row fade-in" style={{ animationDelay: '0.2s' }}>
        <Card
          title="数据上传"
          description="上传员工工资和城市标准数据，执行自动计算"
          href="/upload"
          icon={
            <svg
              className="h-10 w-10 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
              />
            </svg>
          }
        />

        <Card
          title="结果查询"
          description="查看计算结果，支持搜索、分页和导出"
          href="/results"
          icon={
            <svg
              className="h-10 w-10 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
          }
        />
      </div>

      {/* 页脚说明 */}
      <footer className="mt-20 text-center text-sm text-slate-500 fade-in" style={{ animationDelay: '0.4s' }}>
        <p>支持多城市计算 · 自动识别缴费基数 · 导出 Excel 报表</p>
      </footer>
    </main>
  )
}
