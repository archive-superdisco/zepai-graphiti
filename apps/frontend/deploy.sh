#!/bin/bash

# Frontend Deployment Script for ZepAI-Graphiti
set -e

echo "🚀 ZepAI-Graphiti Frontend Deployment"
echo "======================================"
echo ""

# Check if we're in the frontend directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: Must run from frontend directory"
    exit 1
fi

# Build the frontend
echo "📦 Building frontend for production..."
npm run build

echo ""
echo "✅ Build completed successfully!"
echo ""
echo "Choose deployment method:"
echo ""
echo "1) Vercel (Recommended - Automatic SSL, Global CDN)"
echo "2) Netlify (Good alternative - Automatic SSL)"
echo "3) Railway (Full-stack platform)"
echo "4) Preview locally (Test before deploying)"
echo "5) Just build (Manual deployment)"
echo ""
read -p "Enter your choice (1-5): " choice

case $choice in
    1)
        echo ""
        echo "🚀 Deploying to Vercel..."
        if ! command -v vercel &> /dev/null; then
            echo "Installing Vercel CLI..."
            npm i -g vercel
        fi
        echo ""
        echo "📝 Note: You'll need to set VITE_API_URL in Vercel dashboard"
        echo ""
        vercel --prod
        ;;
    2)
        echo ""
        echo "🚀 Deploying to Netlify..."
        if ! command -v netlify &> /dev/null; then
            echo "Installing Netlify CLI..."
            npm i -g netlify-cli
        fi
        echo ""
        echo "📝 Note: You'll need to set VITE_API_URL in Netlify dashboard"
        echo ""
        netlify deploy --prod
        ;;
    3)
        echo ""
        echo "🚀 Deploying to Railway..."
        if ! command -v railway &> /dev/null; then
            echo "❌ Railway CLI not installed"
            echo "Install from: https://docs.railway.app/develop/cli"
            exit 1
        fi
        echo ""
        echo "📝 Note: You'll need to set VITE_API_URL in Railway dashboard"
        echo ""
        railway up
        ;;
    4)
        echo ""
        echo "👁️ Starting preview server..."
        echo "Preview will be available at http://localhost:4173"
        echo ""
        npm run preview
        ;;
    5)
        echo ""
        echo "✅ Build complete! Files are in ./dist directory"
        echo ""
        echo "You can manually deploy the dist folder to:"
        echo "- Any static hosting service"
        echo "- AWS S3 + CloudFront"
        echo "- Google Cloud Storage"
        echo "- Azure Static Web Apps"
        echo ""
        echo "📁 Build location: $(pwd)/dist"
        ;;
    *)
        echo "❌ Invalid choice"
        exit 1
        ;;
esac

echo ""
echo "🎉 Deployment process complete!"
echo ""
echo "⚠️  Important next steps:"
echo "1. Deploy your backend API if not already done"
echo "2. Update VITE_API_URL environment variable with backend URL"
echo "3. Configure CORS on backend to allow your frontend domain"
echo "4. Test the full application end-to-end"