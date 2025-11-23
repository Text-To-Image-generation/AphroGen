# Solana dApp UI

A modern, responsive Solana dApp user interface inspired by hobba.io, built with Next.js, React, TypeScript, and Tailwind CSS.

## Features

✅ **Secure Wallet Connection** - Connect your Solana wallet using industry-standard adapters (Phantom, Slope, Solflare, Torus)
✅ **Real-Time SOL Balance** - View your SOL balance with live updates
✅ **Responsive Design** - Beautiful, mobile-friendly UI with dark theme
✅ **Error Handling** - Comprehensive error handling and user feedback
✅ **Loading States** - Visual feedback with animated spinners
✅ **Type-Safe** - Built with TypeScript in strict mode
✅ **Ready for Integration** - Easily extensible for additional features

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS + PostCSS
- **Web3**: @solana/web3.js, @solana/wallet-adapter-react
- **Wallets**: Phantom, Slope, Solflare, Torus
- **Network**: Solana Devnet (configurable)

## Getting Started

### Prerequisites

- Node.js 18+ (recommended: 20.x)
- npm, yarn, or pnpm

### Installation

1. Clone the repository:
```bash
git clone <repo-url>
cd solana-dapp-ui
```

2. Install dependencies:
```bash
npm install
# or
yarn install
# or
pnpm install
```

3. Create environment file (optional):
```bash
cp .env.example .env.local
```

### Development

Run the development server:
```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Production Build

Build for production:
```bash
npm run build
npm run start
```

## Project Structure

```
solana-dapp-ui/
├── app/
│   ├── layout.tsx          # Root layout with metadata
│   ├── page.tsx            # Home page
│   ├── providers.tsx       # Wallet and Solana providers
│   └── globals.css         # Global styles
├── components/
│   ├── Navigation.tsx      # Top navigation bar
│   ├── Hero.tsx            # Hero section
│   ├── Features.tsx        # Features showcase
│   ├── MainContent.tsx     # Main dashboard
│   ├── WalletInfo.tsx      # Wallet information display
│   ├── Footer.tsx          # Footer section
│   └── LoadingSpinner.tsx  # Loading spinner component
├── package.json            # Dependencies
├── tsconfig.json           # TypeScript configuration
├── tailwind.config.js      # Tailwind CSS configuration
├── next.config.js          # Next.js configuration
└── README.md               # This file
```

## Key Components

### Navigation
- Sticky navigation bar with Solana logo
- Wallet multi-button for connect/disconnect
- Gradient styling with responsive design

### Hero Section
- Welcome heading with gradient text
- Call-to-action for wallet connection
- Success indicator when wallet is connected

### Features Section
- Displays 4 key features with icons
- Card-based layout with hover effects
- Responsive grid (1 col mobile, 2 col tablet, 4 col desktop)

### Dashboard (when wallet connected)
- **Wallet Info Card**: Shows wallet address (full and shortened), SOL balance
- **Quick Actions**: Send SOL, Receive SOL, View Transactions buttons
- **Network Info**: Current network, connection status, RPC endpoint

### Wallet Info Component
- Fetches and displays SOL balance in real-time
- Subscribes to account changes for live updates
- Error handling for failed balance fetches
- Loading states with animated spinner

## Configuration

### Network Selection

Edit `app/providers.tsx` to change the Solana network:

```typescript
// Current: devnet
const endpoint = useMemo(() => clusterApiUrl('devnet'), [])

// For testnet:
// const endpoint = useMemo(() => clusterApiUrl('testnet'), [])

// For mainnet:
// const endpoint = useMemo(() => clusterApiUrl('mainnet-beta'), [])
```

### Wallet Adapters

The following wallet adapters are available by default in `app/providers.tsx`:
- Phantom Wallet
- Slope Wallet
- Solflare Wallet
- Torus Wallet

Add more wallets by importing additional adapters from `@solana/wallet-adapter-wallets`.

### Theme Customization

Modify colors in `tailwind.config.js`:

```javascript
colors: {
  primary: '#8B5CF6',      // Purple
  secondary: '#1F2937',    // Dark gray
  accent: '#EC4899',       // Pink
}
```

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checker

## Acceptance Criteria Met

✅ Users can connect/disconnect their Solana wallet
✅ Connected wallet info displays correctly (address, balance)
✅ UI is responsive and user-friendly
✅ Code follows React best practices
✅ Ready for additional feature integration
✅ Error handling and loading states implemented
✅ TypeScript strict mode enabled
✅ Tailwind CSS for styling
✅ Mobile-first responsive design

## Future Enhancement Ideas

- Send SOL transactions with confirmation
- Receive SOL with QR code generation
- Transaction history/explorer integration
- Token balance display
- NFT gallery
- Smart contract interaction
- Staking interface
- Swap interface (Jupiter integration)

## Troubleshooting

### Wallet Not Connecting
- Ensure you have a Solana wallet extension installed (Phantom, Slope, Solflare, or Torus)
- Check that you're on the Solana Devnet in your wallet settings
- Try refreshing the page

### Balance Not Loading
- Ensure your wallet has a balance on Devnet
- Check that you're on the correct network (Devnet)
- Try connecting to a different wallet

### Build Errors
- Clear `.next` folder: `rm -rf .next`
- Reinstall dependencies: `rm -rf node_modules && npm install`
- Check Node.js version: `node -v` (should be 18+)

## License

This project is open source and available for educational and development purposes.

## Resources

- [Solana Documentation](https://docs.solana.com/)
- [Wallet Adapter Docs](https://wallet-adapter.phantom.app/)
- [Web3.js Documentation](https://web3js.org/)
- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

## Support

For issues and feature requests, please open an issue in the repository or contact the development team.
