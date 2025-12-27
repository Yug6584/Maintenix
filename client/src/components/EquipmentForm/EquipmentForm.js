import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { equipmentAPI } from '../../services/api';
import FormField from './FormField';
import Button from '../common/Button';
import Notification from '../common/Notification';
import './EquipmentForm.css';

const EquipmentForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    uniqueCode: '',
    department: '',
    location: '',
    purchasedOn: '',
    healthScore: 100,
    status: 'Active',
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [notification, setNotification] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const validateUniqueCode = async (code) => {
    if (!code) return;
    try {
      const response = await equipmentAPI.checkUniqueCode(code);
      if (!response.data.available) {
        setErrors(prev => ({
          ...prev,
          uniqueCode: 'This unique code is already in use',
        }));
      }
    } catch (err) {
      console.error('Error checking unique code:', err);
    }
  };

  const validatePurchasedDate = (date) => {
    if (!date) return;
    const selectedDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (selectedDate > today) {
      setErrors(prev => ({
        ...prev,
        purchasedOn: 'Purchase date cannot be in the future',
      }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    
    if (name === 'uniqueCode') {
      validateUniqueCode(value);
    } else if (name === 'purchasedOn') {
      validatePurchasedDate(value);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name) newErrors.name = 'This field is required';
    if (!formData.uniqueCode) newErrors.uniqueCode = 'This field is required';
    if (!formData.department) newErrors.department = 'This field is required';
    if (!formData.location) newErrors.location = 'This field is required';
    if (!formData.purchasedOn) newErrors.purchasedOn = 'This field is required';
    if (!formData.status) newErrors.status = 'This field is required';
    
    if (formData.healthScore < 0 || formData.healthScore > 100) {
      newErrors.healthScore = 'Health score must be between 0 and 100';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    if (Object.keys(errors).some(key => errors[key])) {
      return;
    }
    
    setIsSubmitting(true);
    setSubmitError(null);
    
    try {
      // Try to create via API
      await equipmentAPI.create(formData);
      
      // Show success notification
      setNotification({
        message: 'Equipment created successfully!',
        type: 'success'
      });
      
      // Navigate back after a short delay
      setTimeout(() => {
        navigate('/');
      }, 1500);
    } catch (err) {
      // If backend fails, add to localStorage for mock data
      console.log('Backend not available, adding to local storage');
      
      // Generate equipment ID
      const department = formData.department === 'Office' ? 'OFF' : 'PROD';
      const existingEquipment = JSON.parse(localStorage.getItem('mockEquipment') || '[]');
      const count = existingEquipment.filter(eq => eq.id.startsWith(`EQ-${department}`)).length + 1;
      const newId = `EQ-${department}-${String(count).padStart(3, '0')}`;
      
      const newEquipment = {
        ...formData,
        id: newId,
        healthScore: parseInt(formData.healthScore)
      };
      
      // Save to localStorage
      const updatedEquipment = [...existingEquipment, newEquipment];
      localStorage.setItem('mockEquipment', JSON.stringify(updatedEquipment));
      
      // Show success notification
      setNotification({
        message: 'Equipment created successfully! (Using demo mode)',
        type: 'success'
      });
      
      // Navigate back after a short delay
      setTimeout(() => {
        navigate('/');
      }, 1500);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormValid = () => {
    return (
      formData.name &&
      formData.uniqueCode &&
      formData.department &&
      formData.location &&
      formData.purchasedOn &&
      formData.status &&
      !Object.keys(errors).some(key => errors[key])
    );
  };

  return (
    <div className="equipment-form-container">
      {notification && (
        <Notification
          message={notification.message}
          type={notification.type}
          onClose={() => setNotification(null)}
        />
      )}
      
      <div className="equipment-form-header">
        <h2>Add New Equipment</h2>
        <Button variant="secondary" onClick={() => navigate('/')}>
          Back to List
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="equipment-form">
        {submitError && (
          <div className="submit-error">{submitError}</div>
        )}

        <FormField
          label="Equipment Name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          error={errors.name}
          required
        />

        <FormField
          label="Unique Code"
          name="uniqueCode"
          value={formData.uniqueCode}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.uniqueCode}
          required
          placeholder="e.g., PR-01, CNC-01"
        />

        <FormField
          label="Department"
          name="department"
          type="select"
          value={formData.department}
          onChange={handleChange}
          error={errors.department}
          options={['Office', 'Production Unit']}
          required
        />

        <FormField
          label="Location"
          name="location"
          value={formData.location}
          onChange={handleChange}
          error={errors.location}
          required
          placeholder="e.g., Admin Office, Production Floor A"
        />

        <FormField
          label="Purchased On"
          name="purchasedOn"
          type="date"
          value={formData.purchasedOn}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.purchasedOn}
          required
        />

        <FormField
          label="Initial Health Score"
          name="healthScore"
          type="number"
          value={formData.healthScore}
          onChange={handleChange}
          error={errors.healthScore}
          min="0"
          max="100"
        />

        <FormField
          label="Status"
          name="status"
          type="select"
          value={formData.status}
          onChange={handleChange}
          error={errors.status}
          options={['Active', 'Under Maintenance', 'Scrapped']}
          required
        />

        <div className="form-actions">
          <Button
            type="submit"
            disabled={!isFormValid() || isSubmitting}
            fullWidth
          >
            {isSubmitting ? 'Creating...' : 'Create Equipment'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default EquipmentForm;
