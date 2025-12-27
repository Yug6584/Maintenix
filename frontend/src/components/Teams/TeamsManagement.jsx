import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import MainLayout from '../Layout/MainLayout';
import '../../styles/TeamsManagement.css';

const TeamsManagement = () => {
  const [teams, setTeams] = useState([]);
  const [allTechnicians, setAllTechnicians] = useState([]);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showRemoveModal, setShowRemoveModal] = useState(false);
  const [showWorkModal, setShowWorkModal] = useState(false);
  const [selectedTechnician, setSelectedTechnician] = useState(null);
  const [teamWork, setTeamWork] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    fetchTeamsData();
    fetchAllTechnicians();
  }, []);

  const fetchTeamsData = async () => {
    try {
      setIsLoading(true);
      // Mock data for teams with members
      const mockTeams = [
        {
          teamId: 'T01',
          teamName: 'Mechanical Maintenance Team',
          specialization: 'Mechanical Systems',
          handles: ['CNC Machine', 'Conveyor Belt', 'Air Compressor', 'Hydraulic Press'],
          members: [
            { id: 'tech-001', name: 'John Smith', specialization: 'CNC & Hydraulics', experience: 5, role: 'Lead' },
            { id: 'tech-002', name: 'Mike Johnson', specialization: 'Conveyors & Compressors', experience: 3, role: 'Senior' },
            { id: 'tech-003', name: 'David Wilson', specialization: 'General Mechanical', experience: 7, role: 'Senior' }
          ]
        },
        {
          teamId: 'T02',
          teamName: 'Electrical Maintenance Team',
          specialization: 'Electrical Systems',
          handles: ['Electric Motor', 'Electrical Control Panel', 'Air Conditioner'],
          members: [
            { id: 'tech-004', name: 'Sarah Davis', specialization: 'Motors & Controls', experience: 4, role: 'Lead' },
            { id: 'tech-005', name: 'Robert Brown', specialization: 'HVAC & Electrical', experience: 6, role: 'Senior' },
            { id: 'tech-006', name: 'Lisa Garcia', specialization: 'Power Systems', experience: 8, role: 'Senior' }
          ]
        },
        {
          teamId: 'T03',
          teamName: 'IT Support Team',
          specialization: 'IT Equipment',
          handles: ['Office Printer', 'Desktop Computer', 'Laptop', 'Network Router', 'CCTV Camera'],
          members: [
            { id: 'tech-007', name: 'Alex Chen', specialization: 'Network & Servers', experience: 5, role: 'Lead' },
            { id: 'tech-008', name: 'Emma Taylor', specialization: 'Desktop Support', experience: 3, role: 'Junior' },
            { id: 'tech-009', name: 'James Wilson', specialization: 'Hardware & Printers', experience: 4, role: 'Senior' }
          ]
        }
      ];
      setTeams(mockTeams);
    } catch (error) {
      console.error('Fetch teams error:', error);
      toast.error('Error fetching teams data');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAllTechnicians = async () => {
    try {
      // Mock data for available technicians not in teams
      const mockTechnicians = [
        { id: 'tech-010', name: 'Mark Anderson', specialization: 'Mechanical Systems', experience: 2 },
        { id: 'tech-011', name: 'Jennifer Lee', specialization: 'Electrical Systems', experience: 3 },
        { id: 'tech-012', name: 'Tom Rodriguez', specialization: 'IT Support', experience: 1 },
        { id: 'tech-013', name: 'Amy White', specialization: 'General Maintenance', experience: 4 }
      ];
      setAllTechnicians(mockTechnicians);
    } catch (error) {
      console.error('Fetch technicians error:', error);
      toast.error('Error fetching technicians data');
    }
  };

  const fetchTeamWork = async (teamId) => {
    try {
      // Mock work data for teams
      const mockWork = {
        'T01': [
          { id: 'MR-20241201-001', subject: 'CNC Machine calibration', status: 'Completed', completedBy: 'John Smith', completedDate: '2024-12-20' },
          { id: 'MR-20241202-002', subject: 'Hydraulic Press repair', status: 'In Progress', assignedTo: 'David Wilson', startDate: '2024-12-22' },
          { id: 'MR-20241203-003', subject: 'Air Compressor maintenance', status: 'Completed', completedBy: 'Mike Johnson', completedDate: '2024-12-18' }
        ],
        'T02': [
          { id: 'MR-20241204-004', subject: 'Motor replacement', status: 'Completed', completedBy: 'Sarah Davis', completedDate: '2024-12-19' },
          { id: 'MR-20241205-005', subject: 'Control Panel wiring', status: 'In Progress', assignedTo: 'Robert Brown', startDate: '2024-12-21' },
          { id: 'MR-20241206-006', subject: 'AC unit servicing', status: 'Completed', completedBy: 'Lisa Garcia', completedDate: '2024-12-17' }
        ],
        'T03': [
          { id: 'MR-20241207-007', subject: 'Printer network setup', status: 'Completed', completedBy: 'Alex Chen', completedDate: '2024-12-20' },
          { id: 'MR-20241208-008', subject: 'Computer hardware upgrade', status: 'In Progress', assignedTo: 'Emma Taylor', startDate: '2024-12-23' },
          { id: 'MR-20241209-009', subject: 'Router configuration', status: 'Completed', completedBy: 'James Wilson', completedDate: '2024-12-16' }
        ]
      };
      setTeamWork(mockWork[teamId] || []);
    } catch (error) {
      console.error('Fetch team work error:', error);
      toast.error('Error fetching team work data');
    }
  };

  const handleAddTechnician = (team) => {
    setSelectedTeam(team);
    setShowAddModal(true);
  };

  const handleRemoveTechnician = (team, technician) => {
    setSelectedTeam(team);
    setSelectedTechnician(technician);
    setShowRemoveModal(true);
  };

  const handleViewWork = (team) => {
    setSelectedTeam(team);
    fetchTeamWork(team.teamId);
    setShowWorkModal(true);
  };

  const confirmAddTechnician = (technicianId) => {
    const technician = allTechnicians.find(t => t.id === technicianId);
    if (technician && selectedTeam) {
      // Add technician to team
      const updatedTeams = teams.map(team => {
        if (team.teamId === selectedTeam.teamId) {
          return {
            ...team,
            members: [...team.members, { ...technician, role: 'Junior' }]
          };
        }
        return team;
      });
      
      // Remove from available technicians
      const updatedTechnicians = allTechnicians.filter(t => t.id !== technicianId);
      
      setTeams(updatedTeams);
      setAllTechnicians(updatedTechnicians);
      setShowAddModal(false);
      toast.success(`${technician.name} added to ${selectedTeam.teamName}`);
    }
  };

  const confirmRemoveTechnician = () => {
    if (selectedTechnician && selectedTeam) {
      // Remove from team
      const updatedTeams = teams.map(team => {
        if (team.teamId === selectedTeam.teamId) {
          return {
            ...team,
            members: team.members.filter(m => m.id !== selectedTechnician.id)
          };
        }
        return team;
      });
      
      // Add back to available technicians
      const { role, ...technicianWithoutRole } = selectedTechnician;
      const updatedTechnicians = [...allTechnicians, technicianWithoutRole];
      
      setTeams(updatedTeams);
      setAllTechnicians(updatedTechnicians);
      setShowRemoveModal(false);
      toast.success(`${selectedTechnician.name} removed from ${selectedTeam.teamName}`);
    }
  };

  const getRoleColor = (role) => {
    const colors = {
      'Lead': 'role-lead',
      'Senior': 'role-senior',
      'Junior': 'role-junior'
    };
    return colors[role] || 'role-junior';
  };

  if (isLoading) {
    return (
      <MainLayout>
        <div className="loading-container">
          <div className="loading-spinner">
            <i className="fas fa-spinner fa-spin"></i>
            <span>Loading teams data...</span>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="teams-management-container">
        <div className="page-header">
          <div className="header-content">
            <h1 className="page-title">Teams Management</h1>
            <p className="page-subtitle">Manage maintenance teams and their members</p>
          </div>
        </div>

        <div className="teams-grid">
          {teams.map((team) => (
            <div key={team.teamId} className="team-card">
              <div className="team-header">
                <div className="team-info">
                  <h3 className="team-name">{team.teamName}</h3>
                  <span className="team-id">ID: {team.teamId}</span>
                </div>
                <div className="team-actions">
                  <button 
                    className="btn btn-info"
                    onClick={() => handleViewWork(team)}
                  >
                    View Work History
                  </button>
                  <button 
                    className="btn btn-success"
                    onClick={() => handleAddTechnician(team)}
                  >
                    Add Technician
                  </button>
                </div>
              </div>

              <div className="team-details">
                <div className="specialization">
                  <i className="fas fa-cog"></i>
                  <span>{team.specialization}</span>
                </div>
                <div className="handles">
                  <i className="fas fa-tools"></i>
                  <span>{team.handles.join(', ')}</span>
                </div>
              </div>

              <div className="team-members">
                <div className="members-header">
                  <h4>Team Members ({team.members.length})</h4>
                </div>
                <div className="members-list">
                  {team.members.map((member) => (
                    <div key={member.id} className="member-card">
                      <div className="member-info">
                        <div className="member-name">{member.name}</div>
                        <div className="member-id">ID: {member.id}</div>
                        <div className="member-specialization">{member.specialization}</div>
                        <div className="member-experience">{member.experience} years experience</div>
                      </div>
                      <div className="member-actions">
                        <span className={`role-badge ${getRoleColor(member.role)}`}>
                          {member.role}
                        </span>
                        <button 
                          className="btn btn-danger btn-small"
                          onClick={() => handleRemoveTechnician(team, member)}
                        >
                          Remove from Team
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Add Technician Modal */}
        {showAddModal && (
          <div className="modal-overlay">
            <div className="modal">
              <div className="modal-header">
                <h3>Add Technician to {selectedTeam?.teamName}</h3>
                <button 
                  className="modal-close"
                  onClick={() => setShowAddModal(false)}
                >
                  <i className="fas fa-times"></i>
                </button>
              </div>
              <div className="modal-body">
                <div className="available-technicians">
                  {allTechnicians.length === 0 ? (
                    <div className="empty-state">
                      <p>No available technicians to add</p>
                    </div>
                  ) : (
                    allTechnicians.map((tech) => (
                      <div key={tech.id} className="technician-option">
                        <div className="tech-info">
                          <div className="tech-name">{tech.name}</div>
                          <div className="tech-details">
                            <span>ID: {tech.id}</span>
                            <span>{tech.specialization}</span>
                            <span>{tech.experience} years</span>
                          </div>
                        </div>
                        <button 
                          className="btn btn-primary btn-small"
                          onClick={() => confirmAddTechnician(tech.id)}
                        >
                          Add to Team
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Remove Technician Modal */}
        {showRemoveModal && (
          <div className="modal-overlay">
            <div className="modal">
              <div className="modal-header">
                <h3>Remove Technician</h3>
                <button 
                  className="modal-close"
                  onClick={() => setShowRemoveModal(false)}
                >
                  <i className="fas fa-times"></i>
                </button>
              </div>
              <div className="modal-body">
                <p>Are you sure you want to remove <strong>{selectedTechnician?.name}</strong> from <strong>{selectedTeam?.teamName}</strong>?</p>
                <div className="modal-actions">
                  <button 
                    className="btn btn-secondary"
                    onClick={() => setShowRemoveModal(false)}
                  >
                    Cancel
                  </button>
                  <button 
                    className="btn btn-danger"
                    onClick={confirmRemoveTechnician}
                  >
                    Remove from Team
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Team Work Modal */}
        {showWorkModal && (
          <div className="modal-overlay">
            <div className="modal modal-large">
              <div className="modal-header">
                <h3>{selectedTeam?.teamName} - Work History</h3>
                <button 
                  className="modal-close"
                  onClick={() => setShowWorkModal(false)}
                >
                  <i className="fas fa-times"></i>
                </button>
              </div>
              <div className="modal-body">
                <div className="work-list">
                  {teamWork.length === 0 ? (
                    <div className="empty-state">
                      <p>No work records found for this team</p>
                    </div>
                  ) : (
                    teamWork.map((work) => (
                      <div key={work.id} className="work-item">
                        <div className="work-info">
                          <div className="work-id">{work.id}</div>
                          <div className="work-subject">{work.subject}</div>
                          <div className="work-details">
                            {work.status === 'Completed' ? (
                              <span>Completed by {work.completedBy} on {work.completedDate}</span>
                            ) : (
                              <span>Assigned to {work.assignedTo} since {work.startDate}</span>
                            )}
                          </div>
                        </div>
                        <span className={`status-badge ${work.status === 'Completed' ? 'status-completed' : 'status-progress'}`}>
                          {work.status}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default TeamsManagement;