# 🚀 Frontend Deployment Guide - Vercel

## ✅ Build Status
**Production build ready** in `/dist` directory (4.7MB bundle, 1.36MB gzipped)

## 🎯 Deployment Method: Vercel Only

### Why Vercel?
- **Zero Configuration**: Works out of the box with React/Vite
- **Automatic SSL**: HTTPS enabled by default
- **Global CDN**: Fast loading worldwide
- **Free Tier**: Generous free hosting
- **Git Integration**: Auto-deploy on push
- **Preview Deployments**: Every PR gets a preview URL

## 📦 Quick Deploy Steps

### Method 1: Command Line (Fastest)
```bash
# From frontend directory
cd /Users/rdmtv/Documents/claydev-local/Neo4j/neo4j-graphiti/apps/frontend

# Deploy to Vercel
npx vercel

# Follow prompts:
# ? Set up and deploy? Y
# ? Which scope? (select your account)
# ? Link to existing project? N
# ? Project name? zepai-graphiti
# ? Directory? ./
# ? Override settings? N
```

### Method 2: Vercel Dashboard
1. Go to https://vercel.com/new
2. Import GitHub repository: `superdisco-main/zepai-graphiti`
3. Configure:
   - Root Directory: `apps/frontend`
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. Add Environment Variable:
   - Name: `VITE_API_URL`
   - Value: `https://your-backend-api.com` (update when backend is deployed)
5. Click "Deploy"

### Method 3: Automated Script
```bash
# Run our deployment script
./deploy-vercel.sh
```

## 🔧 Environment Configuration

### Current Setup
```env
# .env.production
VITE_API_URL=https://api.zepai-graphiti.com  # Update with actual backend URL
```

### Setting Environment Variables in Vercel
1. Go to your project in Vercel Dashboard
2. Navigate to Settings → Environment Variables
3. Add:
   - `VITE_API_URL` = Your backend API URL

## 📊 Build Information

### Build Output
- **Location**: `/dist`
- **Main Bundle**: 4.75MB (1.36MB gzipped)
- **Assets**: Optimized and minified
- **Performance**: Fast initial load with code splitting

### Build Command
```bash
npm run build
```

### Preview Locally Before Deploy
```bash
npm run preview
# Opens at http://localhost:4173
```

## 🌐 Post-Deployment

### Your Vercel URLs
After deployment, you'll receive:
- **Production**: `https://zepai-graphiti.vercel.app`
- **Preview**: `https://zepai-graphiti-[hash].vercel.app`
- **Custom Domain**: Can be added in Vercel Dashboard

### Configure Custom Domain (Optional)
1. Vercel Dashboard → Settings → Domains
2. Add your domain (e.g., `app.zepai-graphiti.com`)
3. Update DNS records as instructed
4. SSL certificate auto-configured

### Enable Analytics (Optional)
1. Vercel Dashboard → Analytics
2. Enable Web Analytics (free tier available)
3. View real-time visitor data

## 🔗 Backend Integration

### Important: Deploy Backend First
The frontend needs the backend API. Deploy options:
- Railway (recommended for full-stack)
- Render
- AWS/GCP/Azure

### Update Backend CORS
Add your Vercel domain to allowed origins:
```python
# In backend main.py
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://zepai-graphiti.vercel.app",
        "https://your-custom-domain.com"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

## 🧪 Testing Deployment

### Quick Health Check
```bash
# Check if site is live
curl -I https://zepai-graphiti.vercel.app

# Should return HTTP 200
```

### Manual Testing
- [ ] Homepage loads
- [ ] Navigation works
- [ ] Dashboard displays
- [ ] Responsive on mobile
- [ ] Console has no errors

## 🚨 Troubleshooting

### Blank Page?
- Check browser console for errors
- Verify `VITE_API_URL` is set in Vercel
- Ensure build succeeded in Vercel logs

### API Connection Failed?
- Backend must be deployed
- CORS must allow Vercel domain
- Check network tab for API calls

### Build Failed?
- Check Vercel build logs
- Ensure all dependencies installed
- Verify Node version compatibility

## 📈 Monitoring

### Vercel Dashboard Features
- **Deployments**: View all deployments
- **Functions**: Monitor serverless functions
- **Analytics**: Traffic and performance
- **Logs**: Real-time logs
- **Domains**: Manage custom domains

## 🎯 Current Status

- ✅ **Build**: Production ready
- ✅ **Config**: vercel.json configured
- ✅ **Script**: deploy-vercel.sh ready
- ⏳ **Deploy**: Ready for Vercel
- ⏳ **Backend**: Needs deployment
- ⏳ **API URL**: Needs production URL

## 🚀 Deploy Now!

```bash
# One command deployment
npx vercel --prod

# Or use our script
./deploy-vercel.sh
```

After deployment, your app will be live at:
**https://zepai-graphiti.vercel.app**