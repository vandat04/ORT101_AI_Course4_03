import React, { useState } from 'react';
import { KeyRound } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { isValidEmail } from '../../utils/validation';

export const ForgotPasswordPage: React.FC = () => {
  const { requestPasswordReset, resetPassword } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState<'REQUEST' | 'RESET'>('REQUEST');
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    try {
      await requestPasswordReset(email);
      showToast('Account verified. You may now set a new password.', 'info');
      setStep('RESET');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to find account.');
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    try {
      await resetPassword(email, newPassword);
      showToast('Password has been reset. Please log in.', 'success');
      navigate('/login');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset password.');
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{ display: 'inline-flex', padding: '0.75rem', borderRadius: '14px', background: 'var(--blue-100)', color: 'var(--navy-900)', marginBottom: '0.75rem' }}>
            <KeyRound size={26} />
          </div>
          <h1 style={{ margin: 0, fontSize: '1.4rem', color: 'var(--navy-900)' }}>
            {step === 'REQUEST' ? 'Forgot Password' : 'Reset Password'}
          </h1>
          <p style={{ margin: '0.35rem 0 0', fontSize: '0.88rem', color: 'var(--slate-500)' }}>
            {step === 'REQUEST'
              ? 'Enter your registered email address to reset your password.'
              : `Setting a new password for ${email}`}
          </p>
        </div>

        {error && (
          <div role="alert" style={{ padding: '0.7rem 0.9rem', background: 'var(--danger-bg)', color: 'var(--danger-text)', borderRadius: 'var(--radius-sm)', fontSize: '0.86rem', marginBottom: '1rem' }}>
            {error}
          </div>
        )}

        {step === 'REQUEST' ? (
          <form onSubmit={handleRequest}>
            <div className="form-group">
              <label className="form-label" htmlFor="fp-email">Registered Email</label>
              <input
                id="fp-email"
                type="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="dat.tv@student.edu.vn"
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              Verify Email
            </button>
          </form>
        ) : (
          <form onSubmit={handleReset}>
            <div className="form-group">
              <label className="form-label" htmlFor="rp-new">New Password</label>
              <input
                id="rp-new"
                type="password"
                className="form-control"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="rp-confirm">Confirm New Password</label>
              <input
                id="rp-confirm"
                type="password"
                className="form-control"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              Reset Password
            </button>
          </form>
        )}

        <p style={{ textAlign: 'center', margin: '1.25rem 0 0', fontSize: '0.88rem' }}>
          <Link to="/login" style={{ color: 'var(--blue-600)', fontWeight: 600 }}>
            Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};
