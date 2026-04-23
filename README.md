# 🎵 AI Music Recommendation Application

A full-stack web application that provides personalized music recommendations using AI (Claude), with JWT authentication and MongoDB database.

## Features

✨ **AI-Powered Recommendations** - Get personalized music suggestions based on your preferences using Claude AI
🔐 **Secure Authentication** - User registration and login with JWT tokens
💾 **Data Persistence** - MongoDB database for user accounts
🎨 **Modern UI** - Professional, responsive design built with React
⚡ **Fast Development** - Vite for rapid development experience

## Tech Stack

### Frontend
- **React** - UI library
- **Vite** - Fast build tool
- **React Router** - Routing
- **Axios** - HTTP client
- **CSS3** - Modern styling

### Backend
- **Node.js** - JavaScript runtime
- **Express** - Web framework
- **MongoDB** - Database
- **Mongoose** - MongoDB ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Google Gemini AI SDK** - AI recommendations

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or cloud - MongoDB Atlas)
- Claude API key from Anthropic

## Installation

### 1. Clone/Setup the Project

```bash
cd ai-music-recommendation
```

### 2. Backend Setup

```bash
cd server
npm install
```

### 3. Frontend Setup

```bash
cd ../client
npm install
```

## Configuration

### Backend Environment Variables

Create a `.env` file in the `server` directory:

```env
MONGO_URI=mongodb://localhost:27017/musicapp
GOOGLE_API_KEY=your_google_api_key_here
JWT_SECRET=your_jwt_secret_key_here
PORT=5000
```

**Important:**
- Get your Google API key from [Google AI Studio](https://makersuite.google.com/app/apikey) (Free!)
- For MongoDB: Use local MongoDB or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- Create a strong JWT_SECRET for production

## Running the Application

### Start Backend Server

```bash
cd server
npm start
```

The backend will run on `http://localhost:5000`

### Start Frontend Development Server

In a new terminal:

```bash
cd client
npm run dev
```

The frontend will run on `http://localhost:5174`

## API Endpoints

### Authentication

- **POST** `/api/auth/register` - Register new user
  - Body: `{ username, email, password }`
  - Response: `{ message: "User registered successfully" }`

- **POST** `/api/auth/login` - Login user
  - Body: `{ email, password }`
  - Response: `{ token, username }`

### Recommendations

- **POST** `/api/recommendations` - Get music recommendations
  - Headers: `Authorization: Bearer <token>`
  - Body: `{ preferences: "your music preferences" }`
  - Response: `{ recommendations: "AI recommendations" }`

## Usage

1. **Access the Application**
   - Navigate to `http://localhost:5174` in your browser

2. **Create an Account**
   - Click "Sign Up"
   - Fill in username, email, and password
   - Click "Create Account"

3. **Login**
   - Use your credentials to sign in
   - You'll be redirected to the recommendations page

4. **Get Music Recommendations**
   - Describe your music preferences (e.g., "I like indie rock and lo-fi beats")
   - Click "Get Recommendations"
   - Claude AI will provide personalized song suggestions

## Project Structure

```
ai-music-recommendation/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Recommendations.jsx
│   │   │   ├── Auth.css
│   │   │   └── Recommendations.css
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   └── package.json
│
└── server/
    ├── models/
    │   └── User.js
    ├── routes/
    │   ├── auth.js
    │   └── recommendations.js
    ├── middleware/
    │   └── auth.js
    ├── index.js
    ├── .env
    └── package.json
```

## Database Schema

### User Model

```javascript
{
  username: String (unique),
  email: String (unique),
  password: String (hashed)
}
```

## Error Handling

The application includes comprehensive error handling:

- Validation of user inputs
- Duplicate user prevention
- Invalid credentials handling
- JWT token verification
- API error responses with meaningful messages

## Security Features

🔒 **Password Security**
- Passwords are hashed using bcryptjs
- Never stored in plain text

🔐 **JWT Authentication**
- Secure token-based authentication
- Tokens expire and require re-login

🛡️ **Input Validation**
- Server-side validation for all inputs
- Protection against common attacks

## Production Deployment

For production deployment:

1. **Environment Variables**
   - Use strong JWT_SECRET
   - Use MongoDB Atlas or production MongoDB instance
   - Keep API keys secure

2. **Build Frontend**
   ```bash
   cd client
   npm run build
   ```

3. **Deploy Options**
   - Frontend: Vercel, Netlify, AWS S3
   - Backend: Heroku, Railway, AWS EC2
   - Database: MongoDB Atlas

## Troubleshooting

**MongoDB Connection Error**
- Ensure MongoDB is running
- Check MONGO_URI in .env
- Verify network connectivity

**Registration Not Working**
- Check if user already exists
- Ensure all required fields are filled
- Verify backend server is running

**Recommendations Not Loading**
- Verify Claude API key is valid
- Check token is stored in localStorage
- Ensure backend server is running

**Port Already in Use**
- Change PORT in server .env
- Kill process using the port:
  ```bash
  lsof -i :5000  # macOS/Linux
  netstat -ano | findstr :5000  # Windows
  ```

## Future Enhancements

- User music history and saved recommendations
- Social features (share recommendations)
- Multiple AI model support
- Advanced filtering and preferences
- Spotify/Apple Music integration
- Mobile app version

## License

MIT License - feel free to use this project

## Support

For issues or questions, please create an issue in the repository.

---

**Happy listening! 🎶**