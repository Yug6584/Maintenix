import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Cookies from 'js-cookie';
import MainLayout from '../Layout/MainLayout';
import '../../styles/UserManagement.css';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [selectedDepartment, setSelectedDepartment] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    role: 'Employee',
    department: 'Office',
    employeeId: '',
    phone: '',
    joinDate: ''
  });

  const navigate = useNavigate();

  useEffect(() => {
    fetchUsers();
    fetchDepartments();
  }, []);

  useEffect(() => {
    filterUsers();
  }, [users, selectedDepartment, searchTerm]);

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      const token = Cookies.get('maintenix_token');
      
      if (!token) {
        toast.error('Authentication required');
        navigate('/login');
        return;
      }

      const response = await fetch(`${API_BASE_URL}/users`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      } else if (response.status === 401) {
        toast.error('Session expired. Please login again.');
        navigate('/login');
      } else {
        const error = await response.json();
        toast.error(error.message || 'Failed to fetch users');
      }
    } catch (error) {
      console.error('Fetch users error:', error);
      toast.error('Error fetching users');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const mockDepartments = [
        { id: 'office', name: 'Office', count: 10 },
        { id: 'production', name: 'Production', count: 40 }
      ];
      setDepartments(mockDepartments);
    } catch (error) {
      console.error('Fetch departments error:', error);
    }
  };

  const filterUsers = () => {
    let filtered = users.filter(user => user.role !== 'Technician' && user.role !== 'Admin'); // Exclude technicians and admins

    if (selectedDepartment !== 'All') {
      filtered = filtered.filter(user => user.department === selectedDepartment);
    }

    if (searchTerm) {
      filtered = filtered.filter(user => 
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.employeeId.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredUsers(filtered);
  };

  const handleAddUser = async () => {
    try {
      // Generate employee ID if not provided
      if (!newUser.employeeId) {
        const prefix = newUser.department === 'Office' ? 'OFF' : 'PROD';
        const count = users.filter(u => u.department === newUser.department).length + 1;
        newUser.employeeId = `${prefix}${count.toString().padStart(3, '0')}`;
      }

      const token = Cookies.get('maintenix_token');
      const response = await fetch(`${API_BASE_URL}/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newUser)
      });

      if (response.ok) {
        const addedUser = await response.json();
        setUsers([...users, addedUser]);
        setShowAddModal(false);
        setNewUser({
          name: '',
          email: '',
          role: 'Employee',
          department: 'Office',
          employeeId: '',
          phone: '',
          joinDate: ''
        });
        toast.success('Employee added successfully');
      } else {
        const error = await response.json();
        toast.error(error.message || 'Failed to add employee');
      }
    } catch (error) {
      console.error('Add user error:', error);
      toast.error('Error adding employee');
    }
  };

  const handleDeleteUser = async () => {
    try {
      const token = Cookies.get('maintenix_token');
      const response = await fetch(`${API_BASE_URL}/users/${selectedUser._id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        setUsers(users.filter(user => user._id !== selectedUser._id));
        setShowDeleteModal(false);
        setSelectedUser(null);
        toast.success('Employee deleted successfully');
      } else {
        const error = await response.json();
        toast.error(error.message || 'Failed to delete employee');
      }
    } catch (error) {
      console.error('Delete user error:', error);
      toast.error('Error deleting employee');
    }
  };

  const getRoleColor = (role) => {
    const colors = {
      'Admin': 'role-admin',
      'Manager': 'role-manager',
      'Technician': 'role-technician',
      'Employee': 'role-employee'
    };
    return colors[role] || 'role-employee';
  };

  const getDepartmentColor = (department) => {
    const colors = {
      'Office': 'dept-office',
      'Production': 'dept-production'
    };
    return colors[department] || 'dept-office';
  };

  if (isLoading) {
    return (
      <MainLayout>
        <div className="loading-container">
          <div className="loading-spinner">
            <i className="fas fa-spinner fa-spin"></i>
            <span>Loading users...</span>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="user-management-container">
        <div className="page-header">
          <div className="header-content">
            <h1 className="page-title">User Management</h1>
            <p className="page-subtitle">Manage company employees and their roles</p>
          </div>
          <div className="header-actions">
            <button 
              className="btn btn-success"
              onClick={() => setShowAddModal(true)}
            >
              <i className="fas fa-user-plus"></i>
              Add New Employee
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="filters-section">
          <div className="filters-row">
            <div className="filter-group">
              <label>Department:</label>
              <select 
                value={selectedDepartment} 
                onChange={(e) => setSelectedDepartment(e.target.value)}
                className="form-control"
              >
                <option value="All">All Departments</option>
                <option value="Office">Office ({departments.find(d => d.id === 'office')?.count || 0})</option>
                <option value="Production">Production ({departments.find(d => d.id === 'production')?.count || 0})</option>
              </select>
            </div>
            
            <div className="filter-group search-group">
              <label>Search:</label>
              <input
                type="text"
                placeholder="Search by name, email, or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-control"
              />
            </div>
          </div>
        </div>

        {/* Users Grid */}
        <div className="users-grid">
          {filteredUsers.length === 0 ? (
            <div className="empty-state">
              <i className="fas fa-users"></i>
              <h3>No employees found</h3>
              <p>No employees match your current filters</p>
            </div>
          ) : (
            filteredUsers.map((user) => (
              <div key={user._id} className="user-card">
                <div className="user-header">
                  <div className="user-avatar">
                    <i className="fas fa-user"></i>
                  </div>
                  <div className="user-info">
                    <h3 className="user-name">{user.name}</h3>
                    <span className="user-id">ID: {user.employeeId}</span>
                  </div>
                  <button 
                    className="btn btn-danger btn-small"
                    onClick={() => {
                      setSelectedUser(user);
                      setShowDeleteModal(true);
                    }}
                  >
                    Delete
                  </button>
                </div>

                <div className="user-details">
                  <div className="detail-row">
                    <i className="fas fa-envelope"></i>
                    <span>{user.email}</span>
                  </div>
                  {user.phone && (
                    <div className="detail-row">
                      <i className="fas fa-phone"></i>
                      <span>{user.phone}</span>
                    </div>
                  )}
                  <div className="detail-row">
                    <i className="fas fa-calendar"></i>
                    <span>Joined: {new Date(user.joinDate).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="user-badges">
                  <span className={`role-badge ${getRoleColor(user.role)}`}>
                    {user.role}
                  </span>
                  <span className={`dept-badge ${getDepartmentColor(user.department)}`}>
                    {user.department}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Add User Modal */}
        {showAddModal && (
          <div className="modal-overlay">
            <div className="modal modal-large">
              <div className="modal-header">
                <h3>Add New Employee</h3>
                <button 
                  className="modal-close"
                  onClick={() => setShowAddModal(false)}
                >
                  <i className="fas fa-times"></i>
                </button>
              </div>
              <div className="modal-body">
                <form onSubmit={(e) => { e.preventDefault(); handleAddUser(); }}>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Full Name *</label>
                      <input
                        type="text"
                        className="form-control"
                        value={newUser.name}
                        onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Email *</label>
                      <input
                        type="email"
                        className="form-control"
                        value={newUser.email}
                        onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Role *</label>
                      <select
                        className="form-control"
                        value={newUser.role}
                        onChange={(e) => setNewUser({...newUser, role: e.target.value})}
                        required
                      >
                        <option value="Employee">Employee</option>
                        <option value="Manager">Manager</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Department *</label>
                      <select
                        className="form-control"
                        value={newUser.department}
                        onChange={(e) => setNewUser({...newUser, department: e.target.value})}
                        required
                      >
                        <option value="Office">Office</option>
                        <option value="Production">Production</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Employee ID</label>
                      <input
                        type="text"
                        className="form-control"
                        value={newUser.employeeId}
                        onChange={(e) => setNewUser({...newUser, employeeId: e.target.value})}
                        placeholder="Auto-generated if empty"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Phone</label>
                      <input
                        type="tel"
                        className="form-control"
                        value={newUser.phone}
                        onChange={(e) => setNewUser({...newUser, phone: e.target.value})}
                      />
                    </div>
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">Join Date *</label>
                    <input
                      type="date"
                      className="form-control"
                      value={newUser.joinDate}
                      onChange={(e) => setNewUser({...newUser, joinDate: e.target.value})}
                      required
                    />
                  </div>
                  
                  <div className="modal-actions">
                    <button 
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setShowAddModal(false)}
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      className="btn btn-success"
                    >
                      Add Employee
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Delete User Modal */}
        {showDeleteModal && (
          <div className="modal-overlay">
            <div className="modal">
              <div className="modal-header">
                <h3>Delete Employee</h3>
                <button 
                  className="modal-close"
                  onClick={() => setShowDeleteModal(false)}
                >
                  <i className="fas fa-times"></i>
                </button>
              </div>
              <div className="modal-body">
                <p>Are you sure you want to delete <strong>{selectedUser?.name}</strong>?</p>
                <p className="warning-text">This action cannot be undone.</p>
                <div className="modal-actions">
                  <button 
                    className="btn btn-secondary"
                    onClick={() => setShowDeleteModal(false)}
                  >
                    Cancel
                  </button>
                  <button 
                    className="btn btn-danger"
                    onClick={handleDeleteUser}
                  >
                    Delete Employee
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default UserManagement;