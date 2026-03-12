# Meditrack - Patient Medical Record Management System

A comprehensive MERN stack application for managing patient medical records with role-based access for patients and doctors.

## Features

### For Patients
- **Patient Dashboard**: View medical records overview and quick access to health card
- **Medical Records**: Browse all medical records with filtering options
- **Digital Health Card**: View essential health information in a digital card format
- **Secure Access**: Role-based authentication ensuring patients only see their own records

### For Doctors
- **Doctor Dashboard**: Manage patients and view created records
- **Add Medical Records**: Create detailed medical records with image uploads
- **Patient Management**: Search and manage patients
- **Record Management**: View, edit, and delete medical records

### General Features
- **Authentication**: Secure JWT-based authentication
- **Local Image Storage**: Medical images stored securely on your server
- **Responsive Design**: Mobile-friendly interface
- **Real-time Updates**: Dynamic data loading and updates

## Technology Stack

- **Frontend**: React.js, React Router, Axios
- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **File Upload**: Multer (local storage)
- **Styling**: Custom CSS with responsive design

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud instance)

### Backend Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd meditrack-patient-records
   ```

2. **Install backend dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   
   Update the `.env` file with your configuration:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/meditrack
   JWT_SECRET=your_secure_jwt_secret_key
   ```

4. **Start MongoDB**
   - For local MongoDB: `mongod`
   - For MongoDB Atlas: Use your connection string in MONGODB_URI

5. **Start the backend server**
   ```bash
   npm run server
   ```

### Frontend Setup

1. **Navigate to client directory**
   ```bash
   cd client
   ```

2. **Install frontend dependencies**
   ```bash
   npm install
   ```

3. **Start the React development server**
   ```bash
   npm start
   ```

### Full Application Setup

To run both backend and frontend concurrently:

```bash
# From the root directory
npm run dev
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Medical Records
- `GET /api/records/patient/:patientId` - Get patient records
- `GET /api/records/:id` - Get specific record
- `POST /api/records` - Create new record (Doctor only)
- `DELETE /api/records/:id` - Delete record (Doctor only)

### Patients
- `GET /api/patients` - Get all patients (Doctor only)
- `GET /api/patients/:id` - Get patient profile
- `PUT /api/patients/:id` - Update patient profile
- `GET /api/patients/search/:query` - Search patients (Doctor only)

### Doctors
- `GET /api/doctors` - Get all doctors
- `GET /api/doctors/:id` - Get doctor profile
- `PUT /api/doctors/:id` - Update doctor profile
- `GET /api/doctors/:id/patients` - Get doctor's patients
- `GET /api/doctors/:id/records` - Get doctor's records

## User Roles & Permissions

### Patient
- View own medical records
- Access digital health card
- Update own profile information
- Cannot create or delete records

### Doctor
- Create medical records for patients
- View all patients and their records
- Upload medical images
- Delete records they created
- Search and manage patients

## Database Schema

### User Model
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: ['patient', 'doctor'],
  patientId: String (auto-generated for patients),
  bloodGroup: String,
  emergencyContact: String,
  dateOfBirth: Date,
  phone: String,
  address: String,
  specialization: String (for doctors),
  licenseNumber: String (for doctors)
}
```

### Medical Record Model
```javascript
{
  patientId: ObjectId (ref: User),
  doctorId: ObjectId (ref: User),
  disease: String,
  diagnosis: String,
  treatment: String,
  medications: [{ name, dosage, frequency, duration }],
  symptoms: [String],
  notes: String,
  images: [{ url, filename, originalName, description }],
  recordType: ['consultation', 'lab-result', 'x-ray', 'prescription', 'other'],
  status: ['active', 'resolved', 'ongoing'],
  visitDate: Date,
  followUpDate: Date
}
```

## Security Features

- **Password Hashing**: bcryptjs for secure password storage
- **JWT Authentication**: Secure token-based authentication
- **Role-based Access Control**: Different permissions for patients and doctors
- **Input Validation**: express-validator for request validation
- **CORS Protection**: Configured for secure cross-origin requests

## File Upload

- **Local Image Storage**: Medical images stored in `uploads/medical-images/` directory
- **File Validation**: Only image files allowed, 5MB size limit
- **Multiple Uploads**: Support for up to 5 images per record
- **Automatic Directory Creation**: Upload directories created automatically
- **Secure Access**: Images served through authenticated API endpoints

## Development

### Project Structure
```
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── context/        # React context (Auth)
│   │   └── ...
├── middleware/             # Express middleware
├── models/                 # Mongoose models
├── routes/                 # Express routes
├── uploads/                # Local file storage
│   └── medical-images/     # Medical images directory
├── server.js              # Main server file
└── package.json
```

### Available Scripts

**Backend:**
- `npm start` - Start production server
- `npm run server` - Start development server with nodemon
- `npm run dev` - Start both backend and frontend

**Frontend:**
- `npm start` - Start React development server
- `npm run build` - Build for production
- `npm test` - Run tests

## Deployment

### Backend Deployment
1. Set NODE_ENV=production
2. Configure production MongoDB URI
3. Set secure JWT_SECRET
4. Ensure uploads directory has proper permissions

### Frontend Deployment
1. Build the React app: `npm run build`
2. Serve static files from Express server
3. Configure proper routing for SPA

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support or questions, please contact the development team or create an issue in the repository.