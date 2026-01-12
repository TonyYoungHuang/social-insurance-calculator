import { ProgressBarProps } from '@/types/database'

export default function ProgressBar({
  progress,
  status,
  message,
}: ProgressBarProps) {
  // 状态颜色映射
  const statusColors = {
    idle: 'bg-slate-700',
    uploading: 'bg-gradient-to-r from-violet-600 to-pink-600',
    calculating: 'bg-gradient-to-r from-violet-600 to-pink-600',
    success: 'bg-emerald-500',
    error: 'bg-red-500',
  }

  // 状态文字映射
  const statusText = {
    idle: '就绪',
    uploading: '上传中',
    calculating: '计算中',
    success: '完成',
    error: '错误',
  }

  // 状态图标映射
  const StatusIcon = () => {
    switch (status) {
      case 'uploading':
      case 'calculating':
        return (
          <svg
            className="h-5 w-5 animate-spin text-violet-400"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )
      case 'success':
        return (
          <svg className="h-5 w-5 text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
              clipRule="evenodd"
            />
          </svg>
        )
      case 'error':
        return (
          <svg className="h-5 w-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
              clipRule="evenodd"
            />
          </svg>
        )
      default:
        return null
    }
  }

  return (
    <div className="w-full">
      {/* 状态指示器 */}
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <StatusIcon />
          <span className="text-sm font-medium text-slate-300">{statusText[status]}</span>
        </div>
        {progress > 0 && (
          <span className="text-sm font-medium text-violet-400">{progress}%</span>
        )}
      </div>

      {/* 进度条 */}
      <div className="relative h-2 w-full overflow-hidden rounded-full bg-slate-800">
        <div
          className={`h-full rounded-full transition-all duration-300 ease-out ${
            statusColors[status]
          }`}
          style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
        />
        {/* 光晕效果 */}
        {(status === 'uploading' || status === 'calculating') && (
          <div
            className="absolute inset-0 h-full rounded-full bg-gradient-to-r from-transparent via-white/20 to-transparent"
            style={{
              width: '100%',
              animation: 'shimmer 1.5s infinite',
            }}
          />
        )}
      </div>

      {/* 消息提示 */}
      {message && (
        <p className="mt-2 text-sm text-slate-400">{message}</p>
      )}

      <style jsx>{`
        @keyframes shimmer {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }
      `}</style>
    </div>
  )
}
