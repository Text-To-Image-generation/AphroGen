'use client'

export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t border-gray-700 bg-slate-900/50 py-8 backdrop-blur">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <h3 className="mb-4 font-semibold text-white">Solana dApp</h3>
            <p className="text-sm text-gray-400">
              A modern dApp UI for interacting with the Solana blockchain, inspired by hobba.io.
            </p>
          </div>

          <div>
            <h4 className="mb-4 font-semibold text-white">Quick Links</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <a href="#" className="transition-colors hover:text-purple-400">
                  Documentation
                </a>
              </li>
              <li>
                <a href="#" className="transition-colors hover:text-purple-400">
                  GitHub
                </a>
              </li>
              <li>
                <a href="#" className="transition-colors hover:text-purple-400">
                  Support
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 font-semibold text-white">Resources</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <a
                  href="https://solana.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-purple-400"
                >
                  Solana Docs
                </a>
              </li>
              <li>
                <a
                  href="https://wallet-adapter.phantom.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-purple-400"
                >
                  Wallet Adapter
                </a>
              </li>
              <li>
                <a
                  href="https://web3.js.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-purple-400"
                >
                  Web3.js
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-gray-700 pt-8 text-center text-sm text-gray-500">
          <p>&copy; {currentYear} Solana dApp. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
