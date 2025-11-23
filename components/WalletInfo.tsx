'use client'

import { useConnection, useWallet } from '@solana/wallet-adapter-react'
import { useEffect, useState } from 'react'
import { LAMPORTS_PER_SOL } from '@solana/web3.js'

export function WalletInfo() {
  const { publicKey } = useWallet()
  const { connection } = useConnection()
  const [balance, setBalance] = useState<number | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!publicKey || !connection) {
      setBalance(null)
      return
    }

    const fetchBalance = async () => {
      try {
        setLoading(true)
        setError(null)
        const lamports = await connection.getBalance(publicKey)
        setBalance(lamports / LAMPORTS_PER_SOL)
      } catch (err) {
        setError('Failed to fetch balance')
        console.error('Error fetching balance:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchBalance()

    const subscriptionId = connection.onAccountChange(publicKey, (account) => {
      setBalance(account.lamports / LAMPORTS_PER_SOL)
    })

    return () => {
      connection.removeAccountChangeListener(subscriptionId)
    }
  }, [publicKey, connection])

  if (!publicKey) {
    return (
      <div className="rounded-lg border border-gray-700 bg-slate-800/50 p-6 text-center">
        <p className="text-gray-400">Connect your wallet to view wallet information</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-purple-500/20 bg-gradient-to-br from-slate-800/50 to-slate-900/50 p-6 backdrop-blur">
        <h2 className="mb-4 text-lg font-semibold text-gray-200">Wallet Information</h2>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-gray-400">Wallet Address:</span>
            <span className="font-mono text-sm text-purple-400">
              {publicKey.toBase58().substring(0, 8)}...
              {publicKey.toBase58().substring(publicKey.toBase58().length - 8)}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-gray-400">Full Address:</span>
          </div>
          <div className="break-all rounded bg-slate-900/50 p-3 font-mono text-xs text-gray-300">
            {publicKey.toBase58()}
          </div>

          <div className="pt-4 border-t border-gray-700">
            <div className="flex items-center justify-between">
              <span className="text-gray-400">SOL Balance:</span>
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-purple-500 border-t-transparent"></div>
                  <span className="text-gray-400">Loading...</span>
                </div>
              ) : error ? (
                <span className="text-red-400">{error}</span>
              ) : (
                <span className="text-xl font-bold text-green-400">
                  {balance !== null ? balance.toFixed(4) : '0.0000'} SOL
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
