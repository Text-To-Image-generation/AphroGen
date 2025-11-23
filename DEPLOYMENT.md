# Deployment Guide

This guide covers how to deploy the Solana dApp UI to various platforms.

## Local Development

### Prerequisites
- Node.js 18+ (recommended: 20.x or LTS)
- npm, yarn, or pnpm package manager

### Quick Start

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Visit http://localhost:3000
```

## Production Build

### Build the application
```bash
npm run build
npm run start
```

The application will be optimized and ready for production.

## Deployment to Vercel (Recommended)

Vercel is the platform created by the Next.js team and offers the best experience for Next.js applications.

### Method 1: GitHub Integration (Recommended)

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click "New Project"
4. Select your repository
5. Vercel will automatically detect Next.js and configure it
6. Click "Deploy"
7. Your app will be live!

### Method 2: Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Follow the prompts
```

### Environment Variables on Vercel

1. Go to your Vercel project settings
2. Navigate to "Environment Variables"
3. Add `NEXT_PUBLIC_SOLANA_NETWORK` with value `devnet`, `testnet`, or `mainnet-beta`

**Note:** Any variables prefixed with `NEXT_PUBLIC_` are exposed to the client-side and safe to use for public configuration.

## Deployment to Other Platforms

### Netlify

```bash
# Build command: npm run build
# Publish directory: .next
```

Then deploy:
1. Connect your Git repository to Netlify
2. Set build command to `npm run build`
3. Set publish directory to `.next`
4. Deploy

### Docker Deployment

Create a `Dockerfile`:

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY --from=builder /app/.next ./.next
COPY public ./public

EXPOSE 3000
CMD ["npm", "start"]
```

Build and run:
```bash
docker build -t solana-dapp .
docker run -p 3000:3000 solana-dapp
```

### Traditional Server (VPS/Dedicated)

1. SSH into your server
2. Install Node.js 18+
3. Clone your repository:
   ```bash
   git clone <your-repo-url>
   cd solana-dapp-ui
   ```
4. Install dependencies:
   ```bash
   npm install --production
   ```
5. Build the application:
   ```bash
   npm run build
   ```
6. Use PM2 or similar to run the application:
   ```bash
   npm install -g pm2
   pm2 start npm --name "solana-dapp" -- start
   pm2 startup
   pm2 save
   ```
7. Set up a reverse proxy (nginx/Apache) with SSL

## Network Configuration

### Switching Networks

The application is configured to use Solana Devnet by default. To switch networks:

**For Devnet (Development):**
Already configured. No changes needed.

**For Testnet:**

Edit `app/providers.tsx`:
```typescript
const endpoint = useMemo(() => clusterApiUrl('testnet'), [])
```

**For Mainnet (Production):**

Edit `app/providers.tsx`:
```typescript
const endpoint = useMemo(() => clusterApiUrl('mainnet-beta'), [])
```

**For Custom RPC Endpoint:**

```typescript
const endpoint = useMemo(() => 'https://your-custom-rpc.com', [])
```

## Performance Optimization

The application is already optimized with:
- ✅ Next.js optimized images
- ✅ CSS minification via Tailwind
- ✅ JavaScript tree-shaking
- ✅ Automatic code splitting
- ✅ SWC minification

## Security Considerations

- **Private Keys**: Never expose private keys in the frontend or version control
- **Environment Variables**: Use `.env.local` for local secrets (not committed)
- **Wallet Security**: Users should always verify transactions in their wallet
- **HTTPS**: Always use HTTPS in production
- **Content Security Policy**: Consider adding CSP headers to your deployment

## Environment Variables

### Public Variables (safe to expose)

- `NEXT_PUBLIC_SOLANA_NETWORK` - Network to connect to (default: `devnet`)

### Local Development (.env.local)

Create a `.env.local` file:
```env
NEXT_PUBLIC_SOLANA_NETWORK=devnet
```

## Monitoring

For production deployments, consider:

1. **Error Tracking**: Sentry, Rollbar, or similar
2. **Performance Monitoring**: Vercel Analytics, web-vitals
3. **Uptime Monitoring**: StatusCake, Uptime Robot
4. **User Analytics**: Google Analytics, Mixpanel

## SSL/TLS Certificate

If using a custom domain:
- Use Let's Encrypt for free certificates
- Enable HTTPS enforcement
- Set security headers (HSTS)

## Troubleshooting Deployment Issues

### Build fails with module not found
```bash
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Application won't start
- Check Node.js version: `node -v` (should be 18+)
- Check environment variables are set correctly
- Review application logs

### Wallet not connecting on production
- Ensure wallet extensions work with your domain
- Check browser console for CORS errors
- Verify RPC endpoint is accessible

### Slow performance
- Enable Next.js analytics
- Check network requests in DevTools
- Consider CDN for static assets
- Optimize wallet provider setup

## Support

For deployment issues:
1. Check Next.js deployment docs: https://nextjs.org/docs/deployment
2. Review application logs
3. Check Solana Wallet Adapter docs
4. Open an issue in the repository

## Rollback

If you need to rollback to a previous version:

**On Vercel:** Click "Deployments" and select a previous deployment

**On other platforms:** Redeploy from a previous commit:
```bash
git revert <commit-hash>
npm run build
npm start
```
