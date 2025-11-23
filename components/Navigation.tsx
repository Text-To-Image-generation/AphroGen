'use client'

import { WalletMultiButton } from '@solana/wallet-adapter-react-ui'

export function Navigation() {
  return (
    <nav className="sticky top-0 z-50 border-b border-gray-700 bg-slate-900/50 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="text-2xl font-bold bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">
              ◎
            </div>
            <h1 className="text-xl font-bold text-white">Solana dApp</h1>
          </div>

          <div className="flex items-center gap-4">
            <WalletMultiButton className="!bg-gradient-to-r !from-purple-600 !to-pink-600 !text-white hover:!opacity-90" />
          </div>
        </div>
      </div>
    </nav>
  )
}
