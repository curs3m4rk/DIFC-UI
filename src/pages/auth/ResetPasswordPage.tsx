import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Alert,
  Avatar,
  Box,
  Button,
  CircularProgress,
  Container,
  IconButton,
  InputAdornment,
  Link,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import api from '@/api/axiosInstance';

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const token = useMemo(() => searchParams.get('token') ?? '', [searchParams]);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [errorList, setErrorList] = useState<string[]>([]);
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!token) {
      setError('Reset token is missing or invalid.');
      return;
    }

    if (!newPassword || !confirmPassword) {
      setError('Please fill in all fields.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Password and confirm password must match.');
      return;
    }

    setError('');
    setErrorList([]);
    setSuccess('');
    setLoading(true);

    try {
      const response = await api.post('/auth/reset-password', {
        token,
        newPassword,
        confirmPassword,
      });
      const message = response.data?.message ?? 'Password reset successful.';
      setSuccess(message);
      setTimeout(() => navigate('/login'), 800);
    } catch (err: any) {
      const apiMessage = err.response?.data?.message;
      const errors = err.response?.data?.errors;

      if (Array.isArray(errors) && errors.length > 0) {
        setErrorList(errors);
      } else if (errors && typeof errors === 'object') {
        const flatErrors = Object.values(errors)
          .flat()
          .filter((msg): msg is string => typeof msg === 'string');
        if (flatErrors.length > 0) {
          setErrorList(flatErrors);
        } else {
          const firstKey = Object.keys(errors)[0];
          const firstError = errors[firstKey]?.[0];
          setError(firstError ?? 'Reset password failed.');
        }
      } else {
        setError(apiMessage ?? 'Reset password failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', bgcolor: 'background.default' }}>
      <Container component="main" maxWidth="xs">
        <Paper elevation={6} sx={{ p: { xs: 3, sm: 4 }, borderRadius: 2 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Avatar sx={{ m: 1, bgcolor: 'primary.main' }}>
              <LockOutlinedIcon />
            </Avatar>
            <Typography component="h1" variant="h5" fontWeight={700}>
              Reset password
            </Typography>
            <Typography variant="body2" color="text.secondary" mt={0.5} mb={2} align="center">
              Choose a new password for your account.
            </Typography>
          </Box>

          {!token && (
            <Alert severity="warning" sx={{ mb: 2 }}>
              Reset token is missing. Please use the link from your email.
            </Alert>
          )}

          {errorList.length > 0 && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {errorList.map((msg, index) => (
                <Box key={`${index}-${msg}`}>{msg}</Box>
              ))}
            </Alert>
          )}

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {success && (
            <Alert severity="success" sx={{ mb: 2 }}>
              {success}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit} noValidate sx={{ mt: 1 }}>
            <TextField
              margin="normal"
              required
              fullWidth
              label="New Password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              disabled={loading}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPassword((p) => !p)} edge="end">
                      {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              margin="normal"
              required
              fullWidth
              label="Confirm Password"
              type={showConfirm ? 'text' : 'password'}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={loading}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowConfirm((p) => !p)} edge="end">
                      {showConfirm ? <VisibilityOffIcon /> : <VisibilityIcon />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading || !token}
              sx={{ mt: 1.5, mb: 2 }}
            >
              {loading ? <CircularProgress size={24} color="inherit" /> : 'Reset Password'}
            </Button>

            <Stack direction="row" justifyContent="space-between" flexWrap="wrap" spacing={1}>
              <Link href="/login" variant="body2">
                Back to sign in
              </Link>
            </Stack>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
