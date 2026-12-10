import React, { useState } from 'react';
import { KeyRound, LogOut, Save } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { StatusBadge } from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useLab } from '../../context/LabContext';
import { useToast } from '../../context/ToastContext';
import { formatDisplayDate } from '../../utils/validation';

export const UserProfilePage: React.FC = () => {
  const { currentUser, updateProfile, changePassword, logout } = useAuth();
  const { rentals, equipment } = useLab();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(currentUser?.fullName ?? '');
  const [phoneNumber, setPhoneNumber] = useState(currentUser?.phoneNumber ?? '');
  const [department, setDepartment] = useState(currentUser?.department ?? '');

  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');

  if (!currentUser) return null;

  const myRentals = rentals.filter((r) => r.userId === currentUser.id);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ fullName, phoneNumber, department });
    showToast('Profile updated successfully.', 'success');
  };

  const handleChangePassword = async (e: React.FormEvent) => {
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
      showToast('Password updated.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to update password.', 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">Student ID: {currentUser.studentId} • Registered {formatDisplayDate(currentUser.registrationDate)}</p>
        </div>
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

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem', marginBottom: '1.5rem' }}>
        <form onSubmit={handleSaveProfile} className="card">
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

        <form onSubmit={handleChangePassword} className="card">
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
            <KeyRound size={16} /> Change Password
          </button>
        </form>
      </div>

      <div className="card">
        <h2 className="card-title" style={{ marginBottom: '1rem' }}>Borrowing History ({myRentals.length})</h2>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Request ID</th>
                <th>Equipment</th>
                <th>Borrow Date</th>
                <th>Expected Return</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {myRentals.map((r) => {
                const eq = equipment.find((e) => e.id === r.equipmentId);
                return (
                  <tr key={r.id}>
                    <td><Link to={`/user/rentals/${r.id}`} style={{ color: 'var(--blue-600)', fontWeight: 600 }}>{r.id}</Link></td>
                    <td>{eq?.name ?? r.equipmentId}</td>
                    <td>{formatDisplayDate(r.borrowDate)}</td>
                    <td>{formatDisplayDate(r.expectedReturnDate)}</td>
                    <td><StatusBadge status={r.status} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
