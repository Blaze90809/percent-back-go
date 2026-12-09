import React, { useState } from 'react';
import axios from 'axios';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  TextField,
  Button,
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Link,
  Alert,
} from '@mui/material';

const DeleteAccount = () => {
  const navigate = useNavigate();
  const existingToken = localStorage.getItem('token');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmChecked, setConfirmChecked] = useState(false);
  const [error, setError] = useState('');
  const [deleted, setDeleted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!password) {
      setError('Please enter your password to confirm account deletion.');
      return;
    }

    if (!existingToken && !email.trim()) {
      setError('Please enter your email address and password.');
      return;
    }

    if (!confirmChecked) {
      setError('Please confirm that you want to permanently delete your account.');
      return;
    }

    setSubmitting(true);
    try {
      let token = existingToken;

      if (!token) {
        const loginResp = await axios.post('/api/login', {
          username: email.trim(),
          password,
        });
        token = loginResp.data.token;
      }

      await axios.post(
        '/api/account/delete',
        { password },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      localStorage.removeItem('token');
      setDeleted(true);
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) {
      const serverMsg = err?.response?.data?.error;
      setError(serverMsg || 'Failed to delete account. Please verify your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container maxWidth="xs">
      <Box sx={{ pt: { xs: 3, sm: 6 }, pb: { xs: 4, sm: 6 }, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Card sx={{ width: '100%' }}>
          <CardContent>
            <Typography component="h1" variant="h5" gutterBottom>
              Delete Account
            </Typography>

            {deleted ? (
              <Box sx={{ mt: 2 }}>
                <Alert severity="success" sx={{ mb: 2 }}>
                  Your account and all associated race data have been permanently deleted.
                </Alert>
                <Button variant="contained" fullWidth component={RouterLink} to="/login">
                  Return to Login
                </Button>
              </Box>
            ) : (
              <>
                <Alert severity="warning" sx={{ mb: 2 }}>
                  This permanently deletes your Percent Back account and all stored race records.
                  This action cannot be undone.
                </Alert>

                <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1 }}>
                  {!existingToken && (
                    <TextField
                      margin="normal"
                      required
                      fullWidth
                      id="email"
                      label="Email Address"
                      name="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  )}

                  <TextField
                    margin="normal"
                    required
                    fullWidth
                    name="password"
                    label="Confirm Password"
                    type="password"
                    id="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />

                  <Box sx={{ mt: 1, mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <input
                      id="confirm-delete"
                      type="checkbox"
                      checked={confirmChecked}
                      onChange={(e) => setConfirmChecked(e.target.checked)}
                    />
                    <Typography
                      component="label"
                      htmlFor="confirm-delete"
                      variant="body2"
                      sx={{ cursor: 'pointer' }}
                    >
                      I understand my account and race data will be permanently deleted.
                    </Typography>
                  </Box>

                  {error && (
                    <Typography color="error" variant="body2" sx={{ mt: 1 }}>
                      {error}
                    </Typography>
                  )}

                  <Button
                    type="submit"
                    fullWidth
                    variant="contained"
                    color="error"
                    disabled={submitting}
                    sx={{ mt: 2, mb: 2 }}
                  >
                    {submitting ? 'Deleting...' : 'Permanently Delete Account'}
                  </Button>

                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Link
                      component={RouterLink}
                      to={existingToken ? '/dashboard/input' : '/login'}
                      variant="body2"
                    >
                      {existingToken ? 'Back to Dashboard' : 'Back to Login'}
                    </Link>
                    <Link component={RouterLink} to="/privacy" variant="body2">
                      Privacy Policy
                    </Link>
                  </Box>
                </Box>
              </>
            )}
          </CardContent>
        </Card>
      </Box>
    </Container>
  );
};

export default DeleteAccount;
