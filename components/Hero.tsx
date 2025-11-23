'use client'

import { useWallet } from '@solana/wallet-adapter-react'
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui'

export function Hero() {
  const { publicKey } = useWallet()

  return (
    <div className="relative overflow-hidden py-20">
      <div className="absolute inset-0 bg-gradient-to-b from-purple-600/10 to-transparent"></div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
        <h1 className="mb-6 text-5xl font-bold leading-tight sm:text-6xl">
          <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-red-400 bg-clip-text text-transparent">
            Welcome to Solana dApp
          </span>
        </h1>

        <p className="mx-auto mb-8 max-w-2xl text-xl text-gray-400">
          Connect your Solana wallet to get started. Manage your assets, interact with the
          blockchain, and explore the power of decentralized applications.
        </p>

        {!publicKey && (
          <div className="flex justify-center">
            <WalletMultiButton className="!bg-gradient-to-r !from-purple-600 !to-pink-600 !text-white hover:!opacity-90" />
          </div>
        )}

        {publicKey && (
          <div className="inline-block rounded-lg border border-green-500/20 bg-green-500/5 px-6 py-3">
            <p className="text-green-400">✓ Wallet Connected Successfully</p>
          </div>
        )}
      </div>
    </div>
  )
}
