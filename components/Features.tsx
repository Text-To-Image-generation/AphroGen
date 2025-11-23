'use client'

interface Feature {
  icon: string
  title: string
  description: string
}

const features: Feature[] = [
  {
    icon: '🔐',
    title: 'Secure Wallet Connection',
    description: 'Connect your Solana wallet securely using industry-standard adapters',
  },
  {
    icon: '💰',
    title: 'View SOL Balance',
    description: 'Check your SOL balance in real-time with live updates',
  },
  {
    icon: '⚡',
    title: 'Fast Transactions',
    description: 'Execute transactions quickly on the Solana network',
  },
  {
    icon: '🛡️',
    title: 'Risk-Free',
    description: 'Safe interaction with blockchain through verified contracts',
  },
]

export function Features() {
  return (
    <section className="py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-16 text-center">
          <h2 className="mb-4 text-4xl font-bold text-white">Features</h2>
          <p className="text-lg text-gray-400">
            Everything you need to interact with the Solana blockchain
          </p>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => (
            <div
              key={index}
              className="group rounded-lg border border-gray-700 bg-slate-800/50 p-6 transition-all duration-300 hover:border-purple-500/50 hover:bg-slate-800/80"
            >
              <div className="mb-4 text-4xl">{feature.icon}</div>
              <h3 className="mb-2 text-lg font-semibold text-white">{feature.title}</h3>
              <p className="text-gray-400">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
