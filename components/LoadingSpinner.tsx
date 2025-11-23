'use client'

export function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center py-12">
      <div className="space-y-4 text-center">
        <div className="inline-flex">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-purple-500 border-t-transparent"></div>
        </div>
        <p className="text-gray-400">Loading...</p>
      </div>
    </div>
  )
}
