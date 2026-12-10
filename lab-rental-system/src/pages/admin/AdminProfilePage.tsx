import React, { useState } from 'react';
import { KeyRound, LogOut, RotateCcw, Save } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLab } from '../../context/LabContext';
import { useToast } from '../../context/ToastContext';

export const AdminProfilePage: React.FC = () => {
  const { currentUser, updateProfile, changePassword, logout } = useAuth();
  const { resetDemoData } = useLab();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(currentUser?.fullName ?? '');
  const [phoneNumber, setPhoneNumber] = useState(currentUser?.phoneNumber ?? '');
  const [department, setDepartment] = useState(currentUser?.department ?? '');

  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');

  if (!currentUser) return null;

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ fullName, phoneNumber, department });
    showToast('Admin profile updated.', 'success');
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPass.length < 6) {
      showToast('New password must be at least 6 characters.', 'error');
      return;
    }
    if (newPass !== confirmPass) {
      showToast('Passwords do not match.', 'error');
      return;
    }
    try {
      await changePassword(currPass, newPass);
      setCurrPass('');
      setNewPass('');
      setConfirmPass('');
      showToast('Password changed successfully.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to change password.', 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Profile</h1>
          <p className="page-subtitle">Manage administrator account details and security settings</p>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem' }}>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              resetDemoData();
              showToast('Demo data restored to initial state.', 'info');
            }}
          >
            <RotateCcw size={16} /> Reset Demo Data
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              logout();
              navigate('/login');
            }}
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
        <form onSubmit={handleProfileSave} className="card">
          <h2 className="card-title" style={{ marginBottom: '1rem' }}>Personal Information</h2>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-control" value={currentUser.email} disabled />
          </div>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className="form-control" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Phone Number</label>
            <input className="form-control" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Department</label>
            <input className="form-control" value={department} onChange={(e) => setDepartment(e.target.value)} />
          </div>
          <button type="submit" className="btn btn-primary">
            <Save size={16} /> Save Profile
          </button>
        </form>

        <form onSubmit={handlePasswordChange} className="card">
          <h2 className="card-title" style={{ marginBottom: '1rem' }}>Change Password</h2>
          <div className="form-group">
            <label className="form-label">Current Password</label>
            <input type="password" className="form-control" value={currPass} onChange={(e) => setCurrPass(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">New Password</label>
            <input type="password" className="form-control" value={newPass} onChange={(e) => setNewPass(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Confirm New Password</label>
            <input type="password" className="form-control" value={confirmPass} onChange={(e) => setConfirmPass(e.target.value)} />
          </div>
          <button type="submit" className="btn btn-secondary">
            <KeyRound size={16} /> Update Password
          </button>
        </form>
      </div>
    </div>
  );
};
