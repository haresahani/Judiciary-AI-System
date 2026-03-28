# NyayaAI - Government AI Dispute Resolution Platform

A production-level MERN stack web application that introduces **Level 0 Judge (AI)** - a pre-judicial layer that resolves disputes before escalation to real courts.

## 🏛️ About NyayaAI

NyayaAI works like IRCTC but for legal disputes:
1. User files a case
2. AI analyzes (Level 0 Judge)
3. Opponent responds
4. If both agree → case closed
5. Else → escalate to admin/judge

This system provides faster, fair, and accessible justice through AI-powered dispute resolution.

## 🚀 Features

- **AI-Powered Analysis**: Level 0 Judge provides preliminary recommendations
- **Government-Style UI**: Clean, professional interface following Indian government portal standards
- **Complete Case Management**: From filing to resolution
- **Multi-Role System**: User and Admin roles
- **File Upload**: Support for evidence documents
- **Real-Time Updates**: Live case status tracking
- **Secure Authentication**: JWT-based auth system
- **Responsive Design**: Works on all devices

## 🛠️ Tech Stack

### Frontend
- **React (Vite)** - Modern React framework
- **Tailwind CSS** - Utility-first CSS framework
- **Zustand** - State management
- **Axios** - HTTP client
- **React Router** - Navigation

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Multer** - File uploads

### AI Integration
- **OpenAI API** - AI analysis (with mock fallback)
- **Custom AI prompts** - Legal analysis

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or Atlas)
- Git

## 🛠️ Installation

### 1. Clone the repository
```bash
git clone <repository-url>
cd JudiciaryAI
```

### 2. Install dependencies

#### Backend
```bash
cd server
npm install
```

#### Frontend
```bash
cd ../client
npm install
```

### 3. Environment Setup

Create a `.env` file in the `server` directory:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/nyayaai
JWT_SECRET=nyayaai_jwt_secret_key_2024
OPENAI_API_KEY=your_openai_api_key_here  # Optional
```

**Note**: If you don't have an OpenAI API key, the system will use mock AI responses.

### 4. Database Setup

#### Option A: Local MongoDB
```bash
# Make sure MongoDB is running on localhost:27017
mongod
```

#### Option B: MongoDB Atlas
1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a cluster
3. Get your connection string
4. Update `MONGO_URI` in `.env`

### 5. Seed Database (Optional but Recommended)

Run the seed script to create demo data:

```bash
cd server
npm run seed
```

This will create:
- 1 Admin user
- 3 Regular users
- 3 Sample cases with different statuses

## 🚀 Running the Application

### 1. Start the Backend Server
```bash
cd server
npm run dev
```
Server will run on `http://localhost:5000`

### 2. Start the Frontend Development Server
```bash
cd client
npm run dev
```
Frontend will run on `http://localhost:3000`

### 3. Access the Application

Open your browser and navigate to `http://localhost:3000`

## 👤 Demo Credentials

### Admin User
- **Email**: `admin@nyayaai.gov.in`
- **Password**: `admin123`

### Regular Users
- **Email**: `rajesh.kumar@email.com`
- **Password**: `user123`

- **Email**: `priya.sharma@email.com`
- **Password**: `user123`

- **Email**: `amit.patel@email.com`
- **Password**: `user123`

## 📱 Application Flow

### For Users
1. **Register/Login** - Create account or sign in
2. **File Case** - Submit dispute with details and evidence
3. **AI Analysis** - Get AI recommendation within minutes
4. **Response** - Opponent can submit response
5. **Resolution** - Accept AI decision, respond, or escalate

### For Admins
1. **Admin Panel** - View all cases and statistics
2. **Case Management** - Review escalated cases
3. **System Monitoring** - Track AI performance and system health

## 🎨 UI Design Principles

The interface follows strict government portal guidelines:

- **Colors**: Government blue (#1e3a8a), light gray (#f3f4f6), border gray (#d1d5db)
- **Typography**: Segoe UI font family
- **Layout**: Structured grid, bordered sections, minimal shadows
- **Components**: Solid buttons, clean forms, structured tables

## 📊 Case Status Flow

```
CREATED → AI_ANALYSIS → RESPONSE_PENDING → RESOLVED/ESCALATED
```

- **CREATED**: Case filed by user
- **AI_ANALYSIS**: AI analyzing the case
- **RESPONSE_PENDING**: Waiting for opponent response
- **UNDER_REVIEW**: Human review (if escalated)
- **RESOLVED**: Case closed
- **ESCALATED**: Sent to admin/judge

## 🔐 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Input validation and sanitization
- Rate limiting
- File upload restrictions
- CORS protection

## 🤖 AI Integration

The system includes intelligent AI analysis:

### AI Capabilities
- Legal case summarization
- Preliminary recommendations
- Resolution type suggestions
- Confidence scoring

### Fallback System
If OpenAI API is unavailable, the system uses realistic mock responses based on dispute types.

## 📁 Project Structure

```
JudiciaryAI/
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── store/         # Zustand state management
│   │   └── utils/         # Utility functions
│   ├── package.json
│   └── vite.config.js
├── server/                # Backend Node.js application
│   ├── models/           # Mongoose models
│   ├── routes/           # Express routes
│   ├── middleware/       # Custom middleware
│   ├── scripts/          # Database scripts
│   ├── uploads/          # File upload directory
│   ├── server.js         # Main server file
│   └── package.json
└── README.md
```

## 🧪 Testing

### Health Check
```bash
curl http://localhost:5000/api/health
```

### AI Status Check
```bash
curl http://localhost:5000/api/ai/status
```

## 🚀 Deployment

### Production Build

#### Frontend
```bash
cd client
npm run build
```

#### Backend
```bash
cd server
npm start
```

### Environment Variables for Production
- `NODE_ENV=production`
- `PORT=5000`
- `MONGO_URI=<production-mongodb-uri>`
- `JWT_SECRET=<strong-secret-key>`
- `OPENAI_API_KEY=<openai-api-key>`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For any issues or questions:

- **Helpline**: 1800-NYAYA-AI
- **Email**: support@nyayaai.gov.in
- **Issues**: Create an issue on GitHub

## 🏆 Acknowledgments

- Government of India for digital transformation initiatives
- National Informatics Centre (NIC) for technical support
- OpenAI for AI capabilities
- Open source community for the amazing tools

---

**NyayaAI - Making Justice Accessible to All** 🇮🇳

*Powered by NIC | Government of India*
