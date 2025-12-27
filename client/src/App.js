import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import EquipmentList from './components/EquipmentList/EquipmentList';
import EquipmentForm from './components/EquipmentForm/EquipmentForm';
import EquipmentDetails from './components/EquipmentDetails/EquipmentDetails';
import WorkHistory from './components/WorkHistory/WorkHistory';
import './App.css';

function App() {
  const [user] = useState({ name: 'Admin User', role: 'Administrator' });

  return (
    <Router>
      <div className="App">
        {/* Top Bar */}
        <header className="top-bar">
          <div className="top-bar-left">
            <h1 className="app-title">Maintenix</h1>
          </div>
          <div className="top-bar-right">
            <div className="user-info">
              <span className="user-name">{user.name}</span>
              <span className="user-role">{user.role}</span>
            </div>
            <button className="logout-btn">Logout</button>
          </div>
        </header>

        <div className="app-container">
          {/* Left Sidebar */}
          <aside className="sidebar">
            <nav className="sidebar-nav">
              <NavLink to="/" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'} end>
                <span className="nav-icon">📋</span>
                <span className="nav-text">Equipment List</span>
              </NavLink>
            </nav>
          </aside>

          {/* Main Content Area */}
          <main className="main-content">
            <Routes>
              <Route path="/" element={<EquipmentList />} />
              <Route path="/add" element={<EquipmentForm />} />
              <Route path="/equipment/:id" element={<EquipmentDetails />} />
              <Route path="/work-history" element={<WorkHistory />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}

export default App;
