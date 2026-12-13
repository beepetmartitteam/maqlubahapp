import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { authAPI } from '../api/auth'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  IconButton,
  InputAdornment,
  Link,
  TextField,
  Typography,
} from '@mui/material'
import {
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  Login as LoginIcon,
  EmailOutlined as EmailIcon,
  LockOutlined as LockIcon,
} from '@mui/icons-material'

const LoginPage = () => {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [infoMsg, setInfoMsg] = useState('')
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })

  const handleInputChange = (field) => (event) => {
    setFormData((prev) => ({
      ...prev,
      [field]: event.target.value,
    }))
    if (error) setError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setInfoMsg('')
    setLoading(true)

    try {
      await authAPI.login({
        email: formData.email,
        password: formData.password,
      })
      navigate('/home', { replace: true })
    } catch (err) {
      let msg = err.message || 'Log masuk gagal. Sila cuba lagi.'
      if (msg.includes('Failed to fetch')) {
        msg = 'Ralat rangkaian. Sila semak sambungan internet atau pelayan API.'
      } else if (msg.includes('CORS')) {
        msg = 'Sambungan disekat oleh polisi pelayan.'
      }
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: { xs: 2, sm: 3 },
        background:
          'radial-gradient(circle at top left, #D2EDE1 0%, #F4F6F5 45%, #E8F1FA 100%)',
      }}
    >
      <Card
        sx={{
          width: '100%',
          maxWidth: 420,
          borderRadius: 4,
          boxShadow: 4,
          overflow: 'hidden',
          borderColor: 'grey.200',
        }}
      >
        {/* Brand Top Banner */}
        <Box
          sx={{
            background: 'linear-gradient(135deg, #0A3D2E 0%, #0D5C42 100%)',
            px: 3.5,
            py: 3.5,
            color: '#fff',
            textAlign: 'center',
          }}
        >
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 3,
              bgcolor: 'rgba(255,255,255,0.16)',
              border: '1px solid rgba(255,255,255,0.25)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 22,
              fontWeight: 800,
              mb: 1.5,
            }}
          >
            M
          </Box>
          <Typography variant="h3" sx={{ fontWeight: 700, color: '#fff' }}>
            Maqlubah
          </Typography>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.78)', mt: 0.5 }}>
            Log masuk ke Sistem Pengurusan
          </Typography>
        </Box>

        <CardContent sx={{ p: { xs: 3, sm: 3.5 } }}>
          {error && (
            <Alert severity="error" sx={{ mb: 2.5 }}>
              {error}
            </Alert>
          )}
          {infoMsg && (
            <Alert severity="info" sx={{ mb: 2.5 }}>
              {infoMsg}
            </Alert>
          )}

          <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
          >
            <TextField
              label="E-mel"
              type="email"
              value={formData.email}
              onChange={handleInputChange('email')}
              required
              disabled={loading}
              autoComplete="email"
              placeholder="nama@contoh.com"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <EmailIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              label="Kata Laluan"
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={handleInputChange('password')}
              required
              disabled={loading}
              autoComplete="current-password"
              placeholder="Masukkan kata laluan"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      size="small"
                      onClick={() => setShowPassword((prev) => !prev)}
                      edge="end"
                      aria-label="Tunjuk atau sembunyi kata laluan"
                    >
                      {showPassword ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <Box sx={{ textAlign: 'right', mt: -0.5 }}>
              <Link
                component="button"
                type="button"
                variant="body2"
                underline="hover"
                onClick={() =>
                  setInfoMsg('Sila hubungi pentadbir sistem untuk menetapkan semula kata laluan anda.')
                }
              >
                Lupa kata laluan?
              </Link>
            </Box>

            <Button
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              disabled={loading || !formData.email || !formData.password}
              startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <LoginIcon />}
              sx={{ mt: 0.5 }}
            >
              {loading ? 'Sedang Log Masuk…' : 'Log Masuk'}
            </Button>
          </Box>

          <Box sx={{ textAlign: 'center', mt: 3, pt: 2.5, borderTop: '1px solid', borderColor: 'divider' }}>
            <Typography variant="body2" color="text.secondary">
              Belum mempunyai akaun?{' '}
              <Link
                component="button"
                type="button"
                variant="body2"
                underline="hover"
                sx={{ fontWeight: 700 }}
                onClick={() => navigate('/register')}
              >
                Daftar Akaun
              </Link>
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  )
}

export default LoginPage
