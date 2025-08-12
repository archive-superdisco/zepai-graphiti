#!/bin/bash

# ZepAI-Graphiti Frontend Deployment to Vercel
set -e

echo "🚀 ZepAI-Graphiti Frontend - Vercel Deployment"
echo "=============================================="
echo ""

# Check if we're in the frontend directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: Must run from frontend directory"
    echo "   cd /Users/rdmtv/Documents/claydev-local/Neo4j/neo4j-graphiti/apps/frontend"
    exit 1
fi

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${BLUE}📦 Building frontend for production...${NC}"
npm run build

echo ""
echo -e "${GREEN}✅ Build completed successfully!${NC}"
echo ""

# Check if Vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo -e "${YELLOW}📥 Installing Vercel CLI...${NC}"
    npm i -g vercel
    echo -e "${GREEN}✅ Vercel CLI installed${NC}"
fi

echo -e "${BLUE}🚀 Deploying to Vercel...${NC}"
echo ""
echo "Choose deployment type:"
echo "1) Production deployment (zepai-graphiti.vercel.app)"
echo "2) Preview deployment (for testing)"
echo "3) Skip deployment (build only)"
echo ""
read -p "Enter your choice (1-3): " choice

case $choice in
    1)
        echo ""
        echo -e "${GREEN}🌍 Deploying to production...${NC}"
        echo ""
        vercel --prod
        echo ""
        echo -e "${GREEN}✅ Production deployment complete!${NC}"
        echo ""
        echo "🎉 Your app is live at: https://zepai-graphiti.vercel.app"
        ;;
    2)
        echo ""
        echo -e "${BLUE}👁️ Creating preview deployment...${NC}"
        echo ""
        vercel
        echo ""
        echo -e "${GREEN}✅ Preview deployment complete!${NC}"
        ;;
    3)
        echo ""
        echo -e "${GREEN}✅ Build ready in ./dist directory${NC}"
        echo "   Run 'vercel' when ready to deploy"
        ;;
    *)
        echo "❌ Invalid choice"
        exit 1
        ;;
esac

echo ""
echo -e "${YELLOW}📝 Important Next Steps:${NC}"
echo ""
echo "1. ${YELLOW}Set Environment Variables in Vercel Dashboard:${NC}"
echo "   - Go to: https://vercel.com/dashboard"
echo "   - Select your project: zepai-graphiti"
echo "   - Settings → Environment Variables"
echo "   - Add: VITE_API_URL = [your backend URL]"
echo ""
echo "2. ${YELLOW}Deploy Backend API:${NC}"
echo "   - The frontend needs the backend to be deployed"
echo "   - Update VITE_API_URL with the backend URL"
echo ""
echo "3. ${YELLOW}Configure Backend CORS:${NC}"
echo "   - Add 'https://zepai-graphiti.vercel.app' to allowed origins"
echo ""
echo "4. ${YELLOW}Custom Domain (Optional):${NC}"
echo "   - Vercel Dashboard → Settings → Domains"
echo ""
echo -e "${GREEN}🎉 Deployment script complete!${NC}"