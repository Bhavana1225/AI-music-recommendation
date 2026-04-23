# 🔧 SETUP INSTRUCTIONS - REQUIRED

## Before you can use the application, you MUST configure these values:

### 1. Get Claude API Key
- Go to: https://console.anthropic.com/
- Sign up or log in to your Anthropic account
- Create an API key from the dashboard
- Copy the API key

### 2. Setup Environment Variables

Edit the `.env` file in the `server` folder:

```
MONGO_URI=mongodb://localhost:27017/musicapp
CLAUDE_API_KEY=sk-ant-YOUR_ACTUAL_API_KEY_HERE
JWT_SECRET=your-super-secret-jwt-key-min-32-characters-long
```

Replace:
- `sk-ant-YOUR_ACTUAL_API_KEY_HERE` with your actual Claude API key
- `your-super-secret-jwt-key-min-32-characters-long` with any random string (for production, make it long and random)

### 3. MongoDB Setup

Option A - Local MongoDB:
- Install MongoDB locally or have it running on port 27017

Option B - MongoDB Atlas (Cloud):
- Go to: https://www.mongodb.com/cloud/atlas
- Create a free account
- Create a cluster
- Get connection string (looks like: `mongodb+srv://username:password@cluster.mongodb.net/musicapp`)
- Replace MONGO_URI in .env

### 4. Restart Servers

After updating .env:

```bash
# Terminal 1 - Backend
cd server
npm start

# Terminal 2 - Frontend
cd client
npm run dev
```

-### 5. Test the Application

- Open http://localhost:5174/
- Register a new account
- Login
- Try getting music recommendations

---

## Troubleshooting

**Still getting "invalid x-api-key" error:**
- Your Claude API key is wrong
- Get a new one from https://console.anthropic.com/
- Make sure to use `sk-ant-` format keys

**MongoDB connection failed:**
- Check if MongoDB is running
- Verify MONGO_URI is correct
- For MongoDB Atlas, make sure your IP is whitelisted

**Port conflicts:**
- If ports are in use, update vite.config.js or server .env
