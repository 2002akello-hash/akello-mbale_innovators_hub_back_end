# Mbale Innovators Hub - Backend

A Node.js/Express backend API for the Mbale Innovators Hub project submission and management system.

## Features

- **User Authentication**: JWT-based authentication with role-based access control
- **Project Management**: Full CRUD operations for project submissions
- **File Uploads**: Support for document uploads using Multer
- **Role-Based Access**:
  - **Students**: Submit and manage their projects
  - **Supervisors**: Review and approve/reject student projects
  - **Admins**: Full system access and analytics
- **MongoDB Integration**: Document-based database for flexible data storage

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JSON Web Tokens (JWT)
- **File Uploads**: Multer
- **Security**: bcryptjs for password hashing
- **CORS**: Enabled for cross-origin requests

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)

### Setup Steps

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd mbale-innovators-hub-backend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   Create a `.env` file in the root directory:
   ```env
   MONGO_URI=mongodb://localhost:27017/mbale-innovators-hub
   JWT_SECRET=your-super-secret-jwt-key-here
   PORT=5000
   ```

   **For MongoDB Atlas** (recommended for production):
   ```env
   MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/mbale-innovators-hub
   ```

4. **Start the server**:
   ```bash
   # Development mode (with nodemon)
   npm run dev

   # Production mode
   npm start
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile (protected)

### Projects
- `POST /api/projects` - Submit new project (protected)
- `GET /api/projects` - Get all approved projects (public)
- `GET /api/projects/pending` - Get pending projects (supervisor/admin only)
- `PUT /api/projects/:id/status` - Approve/reject project (supervisor/admin only)
- `GET /api/projects/my` - Get user's own projects (protected)
- `POST /api/projects/:id/comment` - Add comment to project (protected)

### Admin
- `GET /api/admin/analytics` - Get system analytics (admin only)
- `GET /api/admin/users` - Get all users (admin only)

## Project Structure

```
mbale-innovators-hub-backend/
├── middleware/
│   └── auth.js              # Authentication middleware
├── models/
│   ├── User.js             # User model
│   └── Project.js          # Project model
├── routes/
│   ├── auth.js             # Authentication routes
│   ├── projects.js         # Project management routes
│   └── admin.js            # Admin routes
├── uploads/                # File upload directory
├── .env                    # Environment variables
├── app.js                  # Main application file
├── package.json            # Dependencies and scripts
└── README.md              # This file
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/mbale-innovators-hub` |
| `JWT_SECRET` | Secret key for JWT signing | Required |
| `PORT` | Server port | `5000` |

## User Roles

1. **Student**: Can submit projects, view their own projects, edit pending projects
2. **Supervisor**: Can view pending projects, approve/reject projects, view approved projects
3. **Admin**: Full access including user management and system analytics

## Development

### Available Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with auto-reload
- `npm test` - Run tests (not implemented yet)

### Code Style

- Use ESLint for code linting
- Follow standard JavaScript/Node.js conventions
- Use async/await for asynchronous operations

## Deployment

### Local Development
1. Ensure MongoDB is running locally
2. Set environment variables
3. Run `npm run dev`

### Production Deployment
1. Set up MongoDB Atlas or production MongoDB instance
2. Configure environment variables
3. Use a process manager like PM2
4. Set up reverse proxy (nginx recommended)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the ISC License.

## Support

For support or questions, please open an issue in the repository.