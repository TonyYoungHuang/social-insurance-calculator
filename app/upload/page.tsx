'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import FileUpload from '@/components/FileUpload'
import ProgressBar from '@/components/ProgressBar'
import { UploadResponse } from '@/types/database'

export default function UploadPage() {
  const router = useRouter()

  // 上传状态
  const [citiesUploadStatus, setCitiesUploadStatus] = useState<
    'idle' | 'uploading' | 'success' | 'error'
  >('idle')
  const [salariesUploadStatus, setSalariesUploadStatus] = useState<
    'idle' | 'uploading' | 'success' | 'error'
  >('idle')

  // 计算状态
  const [calculationStatus, setCalculationStatus] = useState<
    'idle' | 'calculating' | 'success' | 'error'
  >('idle')
  const [calculationProgress, setCalculationProgress] = useState(0)
  const [calculationMessage, setCalculationMessage] = useState('')

  // 上传时间记录
  const [citiesUploadTime, setCitiesUploadTime] = useState<Date | null>(null)
  const [salariesUploadTime, setSalariesUploadTime] = useState<Date | null>(null)

  // 错误消息
  const [errorMessage, setErrorMessage] = useState('')

  // 上传城市数据
  const handleUploadCities = async (file: File): Promise<UploadResponse> => {
    setCitiesUploadStatus('uploading')
    setErrorMessage('')

    try {
      const formData = new FormData()
      formData.append('type', 'cities')
      formData.append('file', file)

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      const result: UploadResponse = await response.json()

      if (result.success) {
        setCitiesUploadStatus('success')
        setCitiesUploadTime(new Date())
      } else {
        setCitiesUploadStatus('error')
        setErrorMessage(result.message + (result.error ? `: ${result.error}` : ''))
      }

      return result
    } catch (error) {
      setCitiesUploadStatus('error')
      setErrorMessage('网络错误，请检查连接后重试')
      return {
        success: false,
        message: '网络错误',
        error: error instanceof Error ? error.message : '未知错误',
      }
    }
  }

  // 上传工资数据
  const handleUploadSalaries = async (file: File): Promise<UploadResponse> => {
    setSalariesUploadStatus('uploading')
    setErrorMessage('')

    try {
      const formData = new FormData()
      formData.append('type', 'salaries')
      formData.append('file', file)

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      const result: UploadResponse = await response.json()

      if (result.success) {
        setSalariesUploadStatus('success')
        setSalariesUploadTime(new Date())
      } else {
        setSalariesUploadStatus('error')
        setErrorMessage(result.message + (result.error ? `: ${result.error}` : ''))
      }

      return result
    } catch (error) {
      setSalariesUploadStatus('error')
      setErrorMessage('网络错误，请检查连接后重试')
      return {
        success: false,
        message: '网络错误',
        error: error instanceof Error ? error.message : '未知错误',
      }
    }
  }

  // 执行计算
  const handleCalculate = async () => {
    setCalculationStatus('calculating')
    setCalculationProgress(0)
    setCalculationMessage('正在验证数据...')
    setErrorMessage('')

    // 模拟进度
    const progressInterval = setInterval(() => {
      setCalculationProgress((prev) => {
        if (prev >= 90) {
          clearInterval(progressInterval)
          return 90
        }
        return prev + 10
      })
    }, 200)

    try {
      const response = await fetch('/api/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cityName: '佛山' }),
      })

      clearInterval(progressInterval)
      setCalculationProgress(100)

      const result = await response.json()

      if (result.success) {
        setCalculationMessage(`计算完成！共处理 ${result.count} 位员工的数据`)
        setCalculationStatus('success')

        // 延迟后跳转到结果页
        setTimeout(() => {
          router.push('/results')
        }, 1500)
      } else {
        setCalculationStatus('error')
        setCalculationMessage(result.message)
        if (result.error) {
          setErrorMessage(result.error)
        }
      }
    } catch (error) {
      clearInterval(progressInterval)
      setCalculationStatus('error')
      setCalculationMessage('计算失败')
      setErrorMessage('网络错误，请检查连接后重试')
    }
  }

  // 是否可以开始计算
  const canCalculate =
    citiesUploadStatus === 'success' && salariesUploadStatus === 'success'

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-5xl">
        {/* 返回链接 */}
        <Link
          href="/"
          className="mb-8 inline-flex items-center text-sm font-medium text-slate-400 hover:text-white transition-colors"
        >
          <svg
            className="mr-2 h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          返回首页
        </Link>

        {/* 页面标题 */}
        <div className="mb-12 text-center fade-in">
          <h1 className="mb-3 text-4xl font-bold gradient-text">数据上传</h1>
          <p className="text-slate-400">
            上传 Excel 数据文件，执行五险一金自动计算
          </p>
        </div>

        {/* 上传区域 - 并排居中 */}
        <div className="mx-auto mb-10 grid max-w-3xl grid-cols-1 gap-6 sm:grid-cols-2 fade-in" style={{ animationDelay: '0.1s' }}>
          <FileUpload
            title="城市标准数据"
            description="城市社保基数和缴纳比例"
            onUpload={handleUploadCities}
            uploadStatus={citiesUploadStatus}
            lastUploadTime={citiesUploadTime}
          />

          <FileUpload
            title="员工工资数据"
            description="员工工资记录 Excel 文件"
            onUpload={handleUploadSalaries}
            uploadStatus={salariesUploadStatus}
            lastUploadTime={salariesUploadTime}
          />
        </div>

        {/* 计算区域 */}
        <div className="mx-auto max-w-3xl rounded-3xl glass p-8 fade-in" style={{ animationDelay: '0.2s' }}>
          <h3 className="mb-6 text-xl font-semibold text-white">
            执行计算并存储结果
          </h3>

          {/* 进度条 */}
          {calculationStatus !== 'idle' && (
            <div className="mb-6">
              <ProgressBar
                progress={calculationProgress}
                status={calculationStatus}
                message={calculationMessage}
              />
            </div>
          )}

          {/* 计算按钮 */}
          <button
            onClick={handleCalculate}
            disabled={!canCalculate || calculationStatus === 'calculating'}
            className={`w-full rounded-2xl py-4 font-semibold text-lg text-white transition-all duration-300 ${
              canCalculate && calculationStatus !== 'calculating'
                ? 'bg-gradient-to-r from-violet-600 to-pink-600 hover:from-violet-500 hover:to-pink-500 shadow-lg shadow-violet-500/30 hover:shadow-xl hover:shadow-violet-500/40'
                : 'cursor-not-allowed bg-slate-700'
            }`}
          >
            {calculationStatus === 'calculating'
              ? '计算中...'
              : calculationStatus === 'success'
              ? '计算完成！'
              : '开始计算'}
          </button>

          {!canCalculate && calculationStatus === 'idle' && (
            <p className="mt-4 text-center text-sm text-slate-500">
              请先完成两项数据上传
            </p>
          )}
        </div>

        {/* 错误提示 */}
        {errorMessage && (
          <div className="mx-auto mt-8 max-w-3xl rounded-2xl glass border border-red-500/30 bg-red-500/10 p-4 fade-in">
            <div className="flex items-start">
              <svg
                className="h-5 w-5 flex-shrink-0 text-red-400"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-400">操作失败</h3>
                <p className="mt-1 text-sm text-red-300">{errorMessage}</p>
              </div>
            </div>
          </div>
        )}

        {/* 使用说明 */}
        <div className="mx-auto mt-8 max-w-3xl rounded-2xl glass border border-violet-500/30 bg-violet-500/10 p-6 fade-in" style={{ animationDelay: '0.3s' }}>
          <h4 className="mb-3 font-semibold text-violet-400">使用说明</h4>
          <ul className="grid grid-cols-1 gap-2 text-sm text-slate-400 sm:grid-cols-2">
            <li className="flex items-start">
              <span className="mr-2 text-violet-500">•</span>
              <span>支持 .xlsx, .xls 格式</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2 text-violet-500">•</span>
              <span>重复上传将覆盖原有数据</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2 text-violet-500">•</span>
              <span>数据验证通过后即可执行计算</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2 text-violet-500">•</span>
              <span>计算完成后自动跳转到结果页</span>
            </li>
          </ul>
        </div>
      </div>
    </main>
  )
}
