import Link from 'next/link'
import { CardProps } from '@/types/database'

export default function Card({ title, description, href, icon }: CardProps) {
  return (
    <Link
      href={href}
      className="group relative block w-full max-w-md overflow-hidden rounded-3xl glass p-8 transition-all duration-500 hover:scale-105 hover:shadow-2xl fade-in"
    >
      {/* 渐变背景 */}
      <div className="absolute inset-0 bg-gradient-to-br from-violet-600/20 to-pink-600/20 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

      <div className="relative flex h-full flex-col items-center text-center">
        {/* 图标 */}
        {icon && (
          <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-pink-600 text-4xl transition-transform duration-300 group-hover:scale-110 group-hover:rotate-5 shadow-lg shadow-violet-500/30">
            {icon}
          </div>
        )}

        {/* 标题 */}
        <h2 className="mb-3 text-2xl font-bold text-white">{title}</h2>

        {/* 描述 */}
        <p className="text-slate-400">{description}</p>

        {/* 箭头指示器 */}
        <div className="mt-6 flex items-center text-sm font-medium text-violet-400 opacity-0 transition-all duration-300 group-hover:opacity-100">
          <span>点击进入</span>
          <svg
            className="ml-1 h-4 w-4 transform transition-transform duration-300 group-hover:translate-x-1"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </div>

      {/* 装饰性光晕 */}
      <div className="pointer-events-none absolute -right-20 -top-20 h-40 w-40 rounded-full bg-violet-600/30 blur-3xl transition-opacity duration-500 group-hover:opacity-50" />
      <div className="pointer-events-none absolute -bottom-20 -left-20 h-40 w-40 rounded-full bg-pink-600/30 blur-3xl transition-opacity duration-500 group-hover:opacity-50" />
    </Link>
  )
}
