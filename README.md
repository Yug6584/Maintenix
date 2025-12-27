# Maintenix - Asset & Maintenance Management System

## 🏭 Project Overview

**Maintenix** is a comprehensive MERN stack-based maintenance management system designed for **GearWorks Manufacturing Pvt. Ltd.** It provides an Odoo-like unified interface for managing company assets and maintenance workflows with intelligent automation features.

## 🚀 Key Features

### Core Functionality
- **Role-Based Access Control**: Admin, Manager, Technician, Employee roles with specific permissions
- **Single Unified Kanban Board**: All users share the same interface with role-based data filtering
- **Equipment Management**: Complete asset tracking with health scores and maintenance history
- **Maintenance Request Lifecycle**: New → In Progress → Repaired → Scrap workflow
- **Time Tracking**: Comprehensive work logging and duration tracking
- **Preventive Maintenance**: Scheduled maintenance with calendar integration

### 🧠 Intelligence Layer (Project Differentiators)

#### 1. Smart Workload Balancer
- **Intelligent Technician Assignment**: Automatically recommends the best technician based on:
  - Current workload (active tasks count)
  - Team membership and specialization
  - Priority of the request
  - Availability status
- **Workload Analytics**: Real-time team capacity monitoring and utilization tracking
- **Override Capability**: Managers can accept or override AI recommendations

#### 2. Auto Preventive Trigger
- **Pattern Recognition**: Automatically detects equipment breakdown patterns
- **Proactive Recommendations**: Suggests preventive maintenance when:
  - 3+ breakdowns occur within 30 days
  - Equipment health score drops below critical thresholds
  - Recurring issues are identified
- **One-Click Scheduling**: Managers can instantly schedule recommended maintenance
- **Dashboard Alerts**: Real-time notifications for preventive maintenance opportunities

### 🎯 Role-Based Visibility

| Role | Kanban Board Access | Permissions |
|------|-------------------|-------------|
| **Admin** | All requests | Full system access, user management, scrap decisions |
| **Manager** | All requests | Technician assignment, preventive scheduling, scrap decisions |
| **Technician** | Team requests only | Self-assignment, status updates (New→In Progress→Repaired) |
| **Employee** | Own requests only | Create requests, view own request status |

## 🛠 Technology Stack

- **Frontend**: React 18 + Vite + React Router
- **Backend**: Node.js + Express.js
- **Database**: MongoDB + Mongoose ODM
- **Authentication**: JWT with role-based middleware
- **Styling**: Custom CSS with industrial theme
- **Icons**: FontAwesome 6.4.0

## 📊 System Architecture

### Database Models
- **Users**: Role-based user management with team assignments
- **Equipment**: Asset tracking with health scores and breakdown history
- **MaintenanceRequest**: Complete request lifecycle with ML predictions
- **MaintenanceTeam**: Team structure and specializations
- **Department**: Organizational structure

### API Structure
```
/api/auth          - Authentication endpoints
/api/users         - User management
/api/maintenance   - Core maintenance operations
  ├── /equipment   - Equipment data and issues
  ├── /teams       - Team management
  ├── /requests    - CRUD operations for requests
  ├── /kanban-requests - Role-filtered board data
  ├── /ml-predict  - ML risk assessment
  └── /recommend-technician - Smart workload balancer
```

## 🎨 UI/UX Design

### Industrial Theme
- **Primary Colors**: Dark Blue (#1e3a8a), Navy (#1e40af)
- **Secondary**: Grey tones (#6b7280, #9ca3af)
- **Status Colors**: 
  - Success: Green (#10b981)
  - Warning: Orange (#f59e0b)
  - Error: Red (#ef4444)
  - Critical: Dark Red (#dc2626)

### Layout Structure
- **Left Sidebar**: Role-based navigation menu
- **Top Bar**: User info, notifications, logout
- **Main Content**: Dynamic content area with consistent styling
- **Responsive Design**: Mobile-friendly interface

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (v5 or higher)
- npm or yarn package manager

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd Maintenix
```

2. **Backend Setup**
```bash
cd backend
npm install
cp .env.example .env
# Configure your MongoDB URI in .env
npm start
```

3. **Frontend Setup**
```bash
cd frontend
npm install
cp .env.example .env
# Configure API URL in .env
npm run dev
```

4. **Database Seeding**
```bash
cd backend/scripts
node seedCompleteData.js
```

### Default Login Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@maintenix.com | admin123 |
| Manager | john.manager@maintenix.com | manager123 |
| Technician | mike.technician@technician.com | tech123 |
| Employee | alice.johnson@maintenix.com | emp123 |

## 📋 Sample Data

The system comes pre-loaded with:
- **61 Users**: 1 Admin, 1 Manager, 9 Technicians, 50 Employees
- **10 Equipment Items**: Mix of production and office equipment
- **8 Maintenance Requests**: Across all workflow stages
- **3 Maintenance Teams**: Mechanical (T01), Electrical (T02), IT (T03)

## 🔧 Key Workflows

### 1. Creating a Maintenance Request
1. Employee selects equipment from dropdown
2. System auto-loads common issues for that equipment
3. ML model predicts failure risk and priority
4. System auto-assigns appropriate maintenance team
5. Smart Workload Balancer recommends best technician

### 2. Kanban Board Operations
1. **New Requests**: Visible to all, can be self-assigned by technicians
2. **In Progress**: Only assigned technician can update
3. **Repaired**: Technician marks complete with notes
4. **Scrap**: Only Manager/Admin can move to scrap status

### 3. Smart Workload Balancer
1. Manager clicks "Assign Technician" on a request
2. System analyzes all team members' current workload
3. Recommends technician with lowest active task count
4. Shows confidence level and workload details
5. Manager can accept recommendation or override

### 4. Auto Preventive Trigger
1. System continuously monitors equipment breakdown patterns
2. Identifies equipment with 3+ failures in 30 days
3. Generates preventive maintenance recommendations
4. Manager receives dashboard notification
5. One-click scheduling creates preventive request

## 🎯 Business Value

### Operational Efficiency
- **Reduced Downtime**: Proactive maintenance prevents unexpected failures
- **Optimized Workload**: Smart assignment ensures balanced technician utilization
- **Faster Response**: Role-based filtering shows relevant requests immediately

### Cost Savings
- **Preventive Maintenance**: Reduces expensive emergency repairs
- **Equipment Longevity**: Health score tracking extends asset life
- **Resource Optimization**: Intelligent workload distribution

### Compliance & Tracking
- **Complete Audit Trail**: Every action logged with timestamps
- **Performance Metrics**: Equipment health and technician productivity
- **Regulatory Compliance**: Maintenance schedules and documentation

## 🔮 Future Enhancements

### Machine Learning Integration
- **Failure Prediction**: Advanced ML models for equipment failure forecasting
- **Maintenance Optimization**: AI-driven maintenance scheduling
- **Cost Prediction**: Predictive analytics for maintenance budgeting

### Advanced Features
- **Mobile App**: Native mobile application for technicians
- **IoT Integration**: Real-time equipment monitoring sensors
- **Advanced Analytics**: Business intelligence dashboards
- **Inventory Management**: Spare parts and tools tracking

## 🏆 Project Differentiators

1. **Single Board Architecture**: Unlike competitors with separate team boards
2. **Intelligent Automation**: Rule-based AI for workload balancing and preventive triggers
3. **Role-Based Data Filtering**: Same UI, different data visibility
4. **Comprehensive Tracking**: From request creation to completion with full audit trail
5. **Industrial Design**: Purpose-built for manufacturing environments

## 📞 Support

For technical support or questions about the system:
- Check the documentation in `/docs` folder
- Review API endpoints in `/backend/routes`
- Examine component structure in `/frontend/src/components`

## 📄 License

This project is proprietary software developed for GearWorks Manufacturing Pvt. Ltd.

---

**Maintenix** - Intelligent Maintenance Management for Modern Manufacturing