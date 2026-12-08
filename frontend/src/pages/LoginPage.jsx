import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const LoginPage = () => {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setSubmitting(true);

    try {
      const endpoint = isRegisterMode ? '/api/v1/auth/register' : '/api/v1/auth/login';
      const payload = isRegisterMode
        ? { name, email, password, phone }
        : { email, password };

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Authentication failed');
        return;
      }

      if (isRegisterMode) {
        setMessage('Registration successful. Please log in with your credentials.');
        setIsRegisterMode(false);
        setPassword('');
        return;
      }

      login(data.customer, data.token);
      if (data.customer?.role === 'agent') {
        navigate('/agent');
      } else {
        navigate('/my-parcels');
      }
    } catch {
      setError('Network error. Unable to reach server.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '460px' }}>
      <div className="card">
        <h2>{isRegisterMode ? 'Customer Registration' : 'SwiftParcel Login'}</h2>

        {error && <div className="error-box">{error}</div>}
        {message && <div className="success-box">{message}</div>}

        <form onSubmit={handleSubmit}>
          {isRegisterMode && (
            <div className="form-group">
              <label htmlFor="name">Full Name</label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {isRegisterMode && (
            <div className="form-group">
              <label htmlFor="phone">Phone</label>
              <input
                id="phone"
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
            style={{ width: '100%' }}
          >
            {submitting
              ? 'Please wait...'
              : isRegisterMode
                ? 'Register'
                : 'Login'}
          </button>
        </form>

        <div style={{ marginTop: '14px', textAlign: 'center' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setIsRegisterMode((prev) => !prev);
              setError('');
              setMessage('');
            }}
          >
            {isRegisterMode
              ? 'Already have an account? Login'
              : 'New customer? Register'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
