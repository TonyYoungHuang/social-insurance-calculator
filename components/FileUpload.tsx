'use client'

import { useState, useRef } from 'react'
import { FileUploadProps } from '@/types/database'

// 客户端工具函数 - 不依赖 xlsx 库
function isExcelFile(file: File): boolean {
  const validTypes = [
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-excel',
  ]
  const validExtensions = ['.xlsx', '.xls']

  const hasValidType = validTypes.includes(file.type)
  const hasValidExtension = validExtensions.some((ext) =>
    file.name.toLowerCase().endsWith(ext)
  )

  return hasValidType || hasValidExtension
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'

  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
}

export default function FileUpload({
  title,
  description,
  onUpload,
  accept = '.xlsx,.xls',
  uploadStatus = 'idle',
  lastUploadTime,
}: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (file: File | null) => {
    if (!file) return

    if (!isExcelFile(file)) {
      alert('请选择 Excel 文件 (.xlsx 或 .xls)')
      return
    }

    setSelectedFile(file)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)

    if (e.dataTransfer.files.length > 0) {
      handleFileSelect(e.dataTransfer.files[0])
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFileSelect(e.target.files[0])
    }
  }

  const handleUpload = async () => {
    if (!selectedFile) return

    const result = await onUpload(selectedFile)

    if (result.success) {
      setSelectedFile(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleCancel = () => {
    setSelectedFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="rounded-2xl glass p-5 transition-all duration-300 hover:border-violet-500/30">
      {/* 拖拽上传区域 */}
      <div
        className={`relative rounded-xl border-2 border-dashed p-6 text-center transition-all duration-300 ${
          isDragging
            ? 'border-violet-500 bg-violet-500/10'
            : 'border-slate-700 bg-slate-800/30 hover:border-slate-600'
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          onChange={handleInputChange}
          className="hidden"
          disabled={uploadStatus === 'uploading' || uploadStatus === 'calculating'}
        />

        {!selectedFile ? (
          <div className="space-y-3">
            {/* 文件图标 - 更小更精致 */}
            <svg
              className="mx-auto h-8 w-8 text-slate-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
              />
            </svg>

            {/* 标题 */}
            <div>
              <h3 className="text-sm font-semibold text-white">{title}</h3>
              <p className="mt-1 text-xs text-slate-500">{description}</p>
            </div>

            {/* 上传按钮 */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600/20 px-3 py-1.5 text-xs font-medium text-violet-400 transition-colors hover:bg-violet-600/30 disabled:opacity-50"
              disabled={uploadStatus === 'uploading' || uploadStatus === 'calculating'}
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              选择文件
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {/* 已选择文件 - 更小的图标 */}
            <div className="flex items-center justify-center gap-3">
              <svg
                className="h-6 w-6 text-emerald-400 flex-shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <div className="min-w-0 flex-1 text-left">
                <p className="text-xs font-medium text-white truncate">{selectedFile.name}</p>
                <p className="text-xs text-slate-500">{formatFileSize(selectedFile.size)}</p>
              </div>
            </div>

            {/* 操作按钮 */}
            <div className="flex justify-center gap-2">
              <button
                type="button"
                onClick={handleUpload}
                disabled={uploadStatus === 'uploading' || uploadStatus === 'calculating'}
                className="rounded-lg bg-gradient-to-r from-violet-600 to-pink-600 px-4 py-1.5 text-xs font-medium text-white transition-all hover:from-violet-500 hover:to-pink-500 disabled:from-slate-600 disabled:to-slate-600 disabled:cursor-not-allowed shadow-lg shadow-violet-500/30"
              >
                {uploadStatus === 'uploading' ? '上传中...' : '上传'}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                disabled={uploadStatus === 'uploading' || uploadStatus === 'calculating'}
                className="rounded-lg border border-slate-600 bg-slate-800/50 px-4 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-700/50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                取消
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 上传状态 - 更紧凑 */}
      {uploadStatus === 'success' && lastUploadTime && (
        <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-emerald-400">
          <svg className="h-3.5 w-3.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
              clipRule="evenodd"
            />
          </svg>
          <span>
            {lastUploadTime.toLocaleTimeString('zh-CN', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
        </div>
      )}

      {uploadStatus === 'error' && (
        <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-red-400">
          <svg className="h-3.5 w-3.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
              clipRule="evenodd"
            />
          </svg>
          <span>上传失败，请重试</span>
        </div>
      )}
    </div>
  )
}
