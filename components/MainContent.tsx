'use client'

import { useWallet } from '@solana/wallet-adapter-react'
import { WalletInfo } from './WalletInfo'

export function MainContent() {
  const { publicKey } = useWallet()

  return (
    <section className="py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {publicKey && (
          <div className="space-y-8">
            <div>
              <h2 className="mb-8 text-3xl font-bold text-white">Dashboard</h2>
              <WalletInfo />
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-lg border border-gray-700 bg-slate-800/50 p-6 backdrop-blur">
                <h3 className="mb-4 text-lg font-semibold text-white">Quick Actions</h3>
                <div className="space-y-3">
                  <button className="w-full rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 px-4 py-3 font-semibold text-white transition-all duration-200 hover:opacity-90">
                    Send SOL
                  </button>
                  <button className="w-full rounded-lg border border-purple-500/50 bg-transparent px-4 py-3 font-semibold text-purple-400 transition-all duration-200 hover:border-purple-400 hover:bg-purple-500/10">
                    Receive SOL
                  </button>
                  <button className="w-full rounded-lg border border-purple-500/50 bg-transparent px-4 py-3 font-semibold text-purple-400 transition-all duration-200 hover:border-purple-400 hover:bg-purple-500/10">
                    View Transactions
                  </button>
                </div>
              </div>

              <div className="rounded-lg border border-gray-700 bg-slate-800/50 p-6 backdrop-blur">
                <h3 className="mb-4 text-lg font-semibold text-white">Network Info</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Network:</span>
                    <span className="text-purple-400">Devnet</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Status:</span>
                    <span className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-green-500"></span>
                      <span className="text-green-400">Connected</span>
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">RPC Endpoint:</span>
                    <span className="text-xs text-gray-500">api.devnet.solana.com</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {!publicKey && (
          <div className="rounded-lg border border-gray-700 bg-slate-800/50 p-12 text-center">
            <h3 className="mb-2 text-2xl font-semibold text-white">Get Started</h3>
            <p className="text-gray-400">
              Connect your wallet above to access the dashboard and interact with the Solana blockchain.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
