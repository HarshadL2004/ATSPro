# ATSPro

A comprehensive Applicant Tracking System (ATS) with AI-powered resume analysis. This full-stack application allows users to upload resumes in PDF format, receive detailed ATS scores, skill assessments, and personalized feedback to improve their job applications.

## Features

- **User Authentication**: Secure registration and login system
- **Resume Upload**: Support for PDF resume uploads
- **AI-Powered Analysis**: Advanced resume scoring using NLP and machine learning
- **Detailed Feedback**: Comprehensive analysis including:
  - ATS compatibility score
  - Skill extraction and categorization
  - Completeness assessment
  - Keyword density analysis
  - Personalized improvement suggestions
- **Dashboard**: Interactive dashboard with charts and resume history
- **Responsive Design**: Modern React-based frontend

## Technologies Used

- **Frontend**: React 18, Vite, React Router, Chart.js
- **Backend**: Node.js, Express.js, MongoDB with Mongoose
- **AI Service**: Python, FastAPI, spaCy, PyMuPDF
- **Authentication**: JWT, bcrypt
- **File Handling**: Multer for uploads

## Project Structure

```
ATSPro/
├── ai-service/          # Python AI service for resume analysis
│   ├── app.py          # FastAPI application
│   ├── requirements.txt # Python dependencies
│   └── models/
│       └── resume_model.py # Resume analysis logic
├── client/             # React frontend application
│   ├── index.html
│   ├── package.json
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── styles.css
│   │   ├── api/
│   │   │   └── api.js
│   │   ├── components/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   └── utils/
│   │       └── chartConfig.js
│   └── ... (other Vite files)
├── server/             # Node.js backend server
│   ├── .env           # Environment variables
│   ├── package.json
│   ├── server.js      # Express server
│   ├── middleware/
│   │   └── auth.js    # Authentication middleware
│   ├── models/
│   │   ├── Resume.js  # Resume data model
│   │   └── User.js    # User data model
│   ├── routes/
│   │   ├── authRoutes.js   # Authentication routes
│   │   └── resumeRoutes.js # Resume upload routes
│   └── uploads/       # Temporary file storage
└── README.md          # This file
```

## Installation

### Prerequisites

- Node.js (v16 or higher)
- Python (v3.8 or higher)
- MongoDB
- npm or yarn

### Setup Instructions

1. **Clone the repository**
   ```bash
   git clone [<repository-url>](https://github.com/HarshadL2004/ATSPro)
   cd ATSPro
   ```

2. **Setup AI Service**
   ```bash
   cd ai-service
   pip install -r requirements.txt
   python -m spacy download en_core_web_sm
   ```

3. **Setup Backend Server**
   ```bash
   cd ../server
   npm install
   # Create .env file with:
   # JWT_SECRET=your-secret-key
   # MONGODB_URI=mongodb://localhost:27017/atspro
   ```

4. **Setup Frontend Client**
   ```bash
   cd ../client
   npm install
   ```

5. **Start MongoDB**
   Make sure MongoDB is running on your system.

## Usage

1. **Start the AI Service**
   ```bash
   cd ai-service
   uvicorn app:app --reload --port 8001
   ```

2. **Start the Backend Server**
   ```bash
   cd server
   npm start
   ```

3. **Start the Frontend Client**
   ```bash
   cd client
   npm run dev
   ```

4. **Access the Application**
   - Frontend: http://localhost:5173 (default Vite port)
   - Backend API: http://localhost:5000
   - AI Service: http://localhost:8001

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Resume Management
- `POST /api/resume/upload` - Upload and analyze resume (requires auth)
- `GET /api/resume/history` - Get user's resume analysis history (requires auth)

### AI Service

- `POST /analyze` - Analyze resume PDF


## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Built with modern web technologies
- AI analysis powered by spaCy and custom NLP models
- Chart visualizations using Chart.js
