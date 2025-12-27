# Maintenix - Equipment Management System

A modern, full-stack equipment management application built with the MERN stack (MongoDB, Express, React, Node.js).

## Features

- **Equipment Inventory Management**: View, add, and delete equipment with real-time updates
- **Advanced Search & Filtering**: Search by equipment name with department filters (Office/Production Unit)
- **Work History Tracking**: Complete maintenance and service records with filtering options
- **Equipment Details**: Detailed view with service history for each equipment
- **Responsive Design**: Professional industrial theme with mobile-friendly interface
- **Auto-refresh**: Automatic list updates after add/delete operations
- **Mock Data Support**: Works with or without MongoDB connection

## Tech Stack

### Frontend
- React 18
- React Router v6
- Axios for API calls
- CSS3 with modern styling

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- CORS enabled

## Project Structure

```
maintenix/
├── client/                 # React frontend
│   ├── public/
│   └── src/
│       ├── components/
│       │   ├── common/           # Reusable components
│       │   ├── EquipmentList/    # Equipment list view
│       │   ├── EquipmentForm/    # Add equipment form
│       │   ├── EquipmentDetails/ # Equipment details view
│       │   └── WorkHistory/      # Work history view
│       ├── services/             # API service layer
│       ├── App.js
│       └── index.js
│
└── server/                # Node.js backend
    └── src/
        ├── config/        # Database configuration
        ├── controllers/   # Route controllers
        ├── models/        # Mongoose models
        ├── routes/        # API routes
        ├── middleware/    # Error handling
        ├── seeds/         # Seed data
        └── server.js      # Entry point
```

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (optional - app works with mock data)
- npm or yarn

### Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/Yug6584/Maintenix.git
   cd Maintenix
   ```

2. **Install Backend Dependencies**
   ```bash
   cd server
   npm install
   ```

3. **Install Frontend Dependencies**
   ```bash
   cd ../client
   npm install
   ```

4. **Environment Variables**

   Create `.env` file in the `server` directory:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/equipment-management
   ```

   Create `.env` file in the `client` directory:
   ```env
   REACT_APP_API_URL=http://localhost:5000/api
   ```

## Running the Application

### Start Backend Server
```bash
cd server
npm run dev
```
Backend runs on: `http://localhost:5000`

### Start Frontend Server
```bash
cd client
npm start
```
Frontend runs on: `http://localhost:3000`

## Usage

### Equipment Management
- **View Equipment**: Browse all equipment in a sortable table
- **Search**: Type equipment name in the search bar
- **Filter**: Click department buttons (All/Office/Production Unit)
- **Add Equipment**: Click "Add Equipment" button and fill the form
- **Delete Equipment**: Click the red "Delete" button on any equipment row
- **View Details**: Click "View Details" to see equipment information and service history

### Work History
- Click "Work History" button to view all maintenance records
- Filter by Service Type (Preventive/Corrective)
- Filter by Status (Completed/In Progress/Pending)

## API Endpoints

### Equipment
- `GET /api/equipment` - Get all equipment
- `GET /api/equipment/:id` - Get equipment by ID
- `POST /api/equipment` - Create new equipment
- `DELETE /api/equipment/:id` - Delete equipment
- `GET /api/equipment/check-unique-code/:code` - Check unique code availability

### Service History
- `GET /api/service-history` - Get all service records
- `GET /api/service-history/equipment/:id` - Get service history for equipment

## Features in Detail

### Search Functionality
- Searches only by equipment name
- Matches from the beginning of words
- Case-insensitive
- Real-time filtering

### Department Filters
- All Equipment: Shows all items with count
- Office: Shows only office equipment
- Production Unit: Shows only production equipment

### Auto-refresh
- Automatically refreshes after adding equipment
- Automatically refreshes after deleting equipment
- Refreshes when switching browser tabs
- Refreshes when window regains focus

### Mock Data
- Application works without MongoDB
- Uses localStorage for persistence
- Seamless fallback mechanism

## Color Scheme

- **Primary Navy**: #1e3a8a
- **Primary Dark**: #1e293b
- **Secondary Grey**: #64748b
- **Light Grey**: #f1f5f9
- **Accent Green**: #10b981 (Success)
- **Accent Orange**: #f97316 (Warning)
- **Accent Red**: #ef4444 (Error/Delete)

## Contributing

This project was developed as part of a hackathon. Contributions are welcome!

## License

MIT License

## Author

Developed by Yug for the Odoo Hackathon Project

## Acknowledgments

- Built with MERN stack
- Inspired by industrial equipment management systems
- Professional UI/UX design principles
