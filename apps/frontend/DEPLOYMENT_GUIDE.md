# 🚀 Frontend Deployment Guide

## Build Status
✅ **Production build created successfully** in `/dist` directory (4.7MB bundle)

## 🎯 Quick Deploy Options

### Option 1: Vercel (Recommended - Fastest)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy (from frontend directory)
vercel

# Follow prompts:
# - Link to existing project? No
# - What's your project name? zepai-graphiti
# - In which directory is your code? ./
# - Want to override settings? No
```

**Environment Variables in Vercel:**
1. Go to Vercel Dashboard → Project Settings → Environment Variables
2. Add: `VITE_API_URL` = `https://your-backend-url.com`

### Option 2: Netlify
```bash
# Install Netlify CLI
npm i -g netlify-cli

# Deploy (from frontend directory)
netlify deploy

# For production deployment
netlify deploy --prod
```

**Environment Variables in Netlify:**
1. Go to Netlify Dashboard → Site Settings → Environment Variables
2. Add: `VITE_API_URL` = `https://your-backend-url.com`

### Option 3: GitHub Pages
```bash
# Install gh-pages
npm install --save-dev gh-pages

# Add to package.json scripts:
"deploy": "vite build && gh-pages -d dist"

# Deploy
npm run deploy
```

**Note**: GitHub Pages requires the backend API to support CORS.

### Option 4: Railway
```bash
# From frontend directory
railway init

# Deploy
railway up

# Set environment variable
railway variables set VITE_API_URL=https://your-backend-url.com
```

### Option 5: Render
1. Connect GitHub repository to Render
2. **Build Command**: `npm run build`
3. **Publish Directory**: `dist`
4. **Environment Variable**: `VITE_API_URL`

## 🔧 Environment Configuration

### Current Setup
- **Development API**: `http://localhost:8000`
- **Production API**: Needs to be set based on backend deployment

### Update Production API URL
Edit `.env.production`:
```env
VITE_API_URL=https://your-actual-backend-api.com
```

## 📦 Build Details

### Build Output
- **Location**: `/dist`
- **Size**: ~4.7MB (1.36MB gzipped)
- **Files**:
  - `index.html` - Entry point
  - `assets/` - JS, CSS, and static assets

### Build Command
```bash
npm run build
```

### Preview Locally
```bash
npm run preview
# Opens at http://localhost:4173
```

## 🌐 Post-Deployment Configuration

### 1. Update CORS on Backend
Ensure your FastAPI backend allows your frontend domain:

```python
# In backend main.py
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://your-frontend-domain.vercel.app",
        "https://your-custom-domain.com"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### 2. Configure Custom Domain (Optional)
- **Vercel**: Project Settings → Domains
- **Netlify**: Domain Settings → Custom Domain
- **Railway**: Settings → Domains

### 3. SSL/HTTPS
All recommended platforms provide automatic SSL certificates.

## 🧪 Testing Deployment

### Quick Health Check
```bash
# Replace with your deployed URL
curl https://your-app.vercel.app

# Check API connection
curl https://your-app.vercel.app/api/health
```

### Manual Testing Checklist
- [ ] Homepage loads correctly
- [ ] Navigation works
- [ ] Dashboard displays mock data
- [ ] Graph visualization loads
- [ ] WebSocket connection attempts (may fail without backend)
- [ ] Responsive design works on mobile

## 🚨 Troubleshooting

### Common Issues

1. **Blank Page**
   - Check browser console for errors
   - Verify `VITE_API_URL` is set correctly
   - Check CORS configuration

2. **API Connection Failed**
   - Ensure backend is deployed and accessible
   - Verify CORS allows frontend domain
   - Check API URL has correct protocol (https)

3. **Large Bundle Size Warning**
   - Consider code splitting for better performance
   - Implement lazy loading for heavy components

## 📊 Current Deployment Status

- ✅ **Build**: Successful
- ✅ **Configs**: Vercel & Netlify ready
- ⏳ **Deploy**: Ready for platform selection
- ⏳ **Backend**: Needs to be deployed separately
- ⏳ **Environment**: Needs production API URL

## 🎯 Next Steps

1. **Choose deployment platform** (Vercel recommended)
2. **Deploy backend API** (separate process)
3. **Update `VITE_API_URL`** with backend URL
4. **Deploy frontend** using chosen platform
5. **Configure custom domain** (optional)
6. **Test full application** end-to-end

## 📝 Quick Deploy Script

Save this as `deploy.sh`:
```bash
#!/bin/bash
echo "Building frontend..."
npm run build

echo "Choose deployment platform:"
echo "1) Vercel"
echo "2) Netlify"
echo "3) Preview locally"
read -p "Enter choice: " choice

case $choice in
  1)
    vercel --prod
    ;;
  2)
    netlify deploy --prod
    ;;
  3)
    npm run preview
    ;;
  *)
    echo "Invalid choice"
    ;;
esac
```

Make executable: `chmod +x deploy.sh`
Run: `./deploy.sh`