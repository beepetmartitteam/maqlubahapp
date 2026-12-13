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
  Grid,
  IconButton,
  InputAdornment,
  Link,
  TextField,
  Typography,
} from '@mui/material'
import {
  ArrowBack as ArrowBackIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  PersonAdd as PersonAddIcon,
} from '@mui/icons-material'

const RegisterPage = () => {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
  })

  const handleInputChange = (field) => (event) => {
    setFormData((prev) => ({
      ...prev,
      [field]: event.target.value,
    }))
    if (error) setError('')
  }

  const validateForm = () => {
    if (!formData.firstName.trim()) {
      setError('Nama pertama wajib diisi.')
      return false
    }
    if (!formData.lastName.trim()) {
      setError('Nama akhir wajib diisi.')
      return false
    }
    if (!formData.email.trim()) {
      setError('E-mel wajib diisi.')
      return false
    }
    if (!formData.password) {
      setError('Kata laluan wajib diisi.')
      return false
    }
    if (formData.password.length < 6) {
      setError('Kata laluan mestilah sekurang-kurangnya 6 aksara.')
      return false
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Pengesahan kata laluan tidak sepadan.')
      return false
    }
    return true
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!validateForm()) return

    setLoading(true)
    setError('')

    try {
      await authAPI.register({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password,
      })

      setSuccess('Pendaftaran berjaya! Mengalihkan ke halaman log masuk…')
      setTimeout(() => navigate('/login'), 1200)
    } catch (err) {
      let msg = err.message || 'Pendaftaran gagal.'
      if (msg.includes('Failed to fetch')) {
        msg = 'Ralat rangkaian. Sila semak sambungan internet anda.'
      } else if (msg.includes('CORS')) {
        msg = 'Sambungan disekat oleh polisi pelayan.'
      } else if (msg.toLowerCase().includes('email') && msg.toLowerCase().includes('exists')) {
        msg = 'E-mel ini telah didaftarkan. Sila gunakan e-mel lain atau log masuk.'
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
          maxWidth: 460,
          borderRadius: 4,
          boxShadow: 4,
          overflow: 'hidden',
          borderColor: 'grey.200',
        }}
      >
        <Box
          sx={{
            background: 'linear-gradient(135deg, #0A3D2E 0%, #0D5C42 100%)',
            px: 3,
            py: 3,
            color: '#fff',
            position: 'relative',
          }}
        >
          <IconButton
            size="small"
            onClick={() => navigate('/login')}
            aria-label="Kembali ke log masuk"
            sx={{
              position: 'absolute',
              left: 16,
              top: 16,
              color: 'rgba(255,255,255,0.85)',
              bgcolor: 'rgba(255,255,255,0.12)',
              '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' },
            }}
          >
            <ArrowBackIcon fontSize="small" />
          </IconButton>
          <Box sx={{ textAlign: 'center', pt: 1 }}>
            <Typography variant="h3" sx={{ fontWeight: 700, color: '#fff' }}>
              Daftar Akaun Baru
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.78)', mt: 0.5 }}>
              Cipta akaun untuk mengakses Sistem Maqlubah
            </Typography>
          </Box>
        </Box>

        <CardContent sx={{ p: { xs: 3, sm: 3.5 } }}>
          {error && (
            <Alert severity="error" sx={{ mb: 2.5 }}>
              {error}
            </Alert>
          )}
          {success && (
            <Alert severity="success" sx={{ mb: 2.5 }}>
              {success}
            </Alert>
          )}

          <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
          >
            <Grid container spacing={1.5}>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Nama Pertama"
                  value={formData.firstName}
                  onChange={handleInputChange('firstName')}
                  required
                  disabled={loading}
                  autoComplete="given-name"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Nama Akhir"
                  value={formData.lastName}
                  onChange={handleInputChange('lastName')}
                  required
                  disabled={loading}
                  autoComplete="family-name"
                />
              </Grid>
            </Grid>

            <TextField
              label="E-mel"
              type="email"
              value={formData.email}
              onChange={handleInputChange('email')}
              required
              disabled={loading}
              autoComplete="email"
            />

            <TextField
              label="Kata Laluan"
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={handleInputChange('password')}
              required
              disabled={loading}
              autoComplete="new-password"
              helperText="Sekurang-kurangnya 6 aksara"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      size="small"
                      onClick={() => setShowPassword((prev) => !prev)}
                      disabled={loading}
                      edge="end"
                      aria-label="Tunjuk atau sembunyi kata laluan"
                    >
                      {showPassword ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              label="Sahkan Kata Laluan"
              type={showConfirmPassword ? 'text' : 'password'}
              value={formData.confirmPassword}
              onChange={handleInputChange('confirmPassword')}
              required
              disabled={loading}
              autoComplete="new-password"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      size="small"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      disabled={loading}
                      edge="end"
                      aria-label="Tunjuk atau sembunyi pengesahan kata laluan"
                    >
                      {showConfirmPassword ? (
                        <VisibilityOffIcon fontSize="small" />
                      ) : (
                        <VisibilityIcon fontSize="small" />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <Button
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              disabled={loading}
              startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <PersonAddIcon />}
              sx={{ mt: 0.5 }}
            >
              {loading ? 'Mendaftar Akaun…' : 'Daftar Akaun'}
            </Button>
          </Box>

          <Box sx={{ textAlign: 'center', mt: 3, pt: 2.5, borderTop: '1px solid', borderColor: 'divider' }}>
            <Typography variant="body2" color="text.secondary">
              Sudah mempunyai akaun?{' '}
              <Link
                component="button"
                type="button"
                variant="body2"
                underline="hover"
                sx={{ fontWeight: 700 }}
                onClick={() => navigate('/login')}
              >
                Log Masuk
              </Link>
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  )
}

export default RegisterPage
