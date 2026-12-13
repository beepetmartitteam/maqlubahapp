import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Divider,
  Grid,
  TextField,
  Typography,
} from '@mui/material'
import {
  Add as AddIcon,
  ArrowBack as ArrowBackIcon,
  PhotoCamera as PhotoIcon,
} from '@mui/icons-material'
import { customerAPI } from '../api/customer'
import { authAPI } from '../api/auth'
import { uploadToCloudinary } from '../utils/cloudinary'
import { PageHeader } from '../components/ui'

const CustomerAddPage = () => {
  const navigate = useNavigate()
  const fileInputRef = useRef(null)
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    umur: '',
    address: '',
    phone: '',
    email: '',
    kerjaya: '',
    kerjasama: '',
    kehidupankeluarga: '',
    notes: '',
  })
  const [imagePreview, setImagePreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState('')
  const [uploading, setUploading] = useState(false)

  const handleInputChange = (field) => (event) => {
    setFormData((prev) => ({
      ...prev,
      [field]: event.target.value,
    }))
    if (error) setError(null)
  }

  const handleImageUpload = async (event) => {
    const file = event.target.files[0]
    if (!file) return
    try {
      setUploading(true)
      setError(null)
      const result = await uploadToCloudinary(file)
      setImagePreview(result.url)
    } catch (err) {
      setError('Gagal memuat naik gambar: ' + err.message)
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!formData.name || formData.name.trim() === '') {
      setError('Nama penuh wajib diisi.')
      return
    }

    try {
      setLoading(true)
      setError(null)

      const token = authAPI.getToken()
      if (!token) {
        throw new Error('Sesi tamat. Sila log masuk semula.')
      }

      const customerData = {
        name: formData.name,
        location: formData.location || '-',
        age: formData.umur || '-',
        address: formData.address || '-',
        phone: formData.phone || '-',
        email: formData.email || '-',
        kerjaya: formData.kerjaya || '-',
        kerjasama: formData.kerjasama || '-',
        kehidupanKeluarga: formData.kehidupankeluarga || '-',
        notes: formData.notes || '-',
      }

      const images = imagePreview ? [imagePreview] : []
      await customerAPI.createCustomer(token, customerData, images)

      setSuccess('Pelanggan berjaya disimpan!')
      setTimeout(() => navigate('/customer'), 1000)
    } catch (err) {
      setError(err.message || 'Gagal menyimpan pelanggan.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box sx={{ maxWidth: 840, mx: 'auto' }}>
      <PageHeader
        title="Tambah Pelanggan"
        subtitle="Masukkan maklumat profil pelanggan baru"
        backTo="/customer"
      />

      <Card>
        <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
          <Box component="form" onSubmit={handleSubmit}>
            {/* Profile Picture Upload */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5, mb: 3, flexWrap: 'wrap' }}>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageUpload}
                accept="image/*"
                style={{ display: 'none' }}
              />
              <Avatar
                src={imagePreview || undefined}
                onClick={() => fileInputRef.current?.click()}
                sx={{
                  width: 84,
                  height: 84,
                  bgcolor: 'brand.50',
                  color: 'primary.main',
                  border: '2px dashed',
                  borderColor: 'brand.300',
                  cursor: 'pointer',
                }}
              >
                {uploading ? <CircularProgress size={24} /> : <PhotoIcon fontSize="large" />}
              </Avatar>
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                  Gambar Profil
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  Klik avatar atau butang untuk memuat naik gambar.
                </Typography>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<PhotoIcon />}
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {uploading ? 'Memuat naik…' : 'Pilih Gambar'}
                </Button>
              </Box>
            </Box>

            <Divider sx={{ mb: 3 }} />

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

            <Grid container spacing={2}>
              <Grid item xs={12} sm={8}>
                <TextField
                  label="Nama Penuh"
                  value={formData.name}
                  onChange={handleInputChange('name')}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  label="Umur"
                  value={formData.umur}
                  onChange={handleInputChange('umur')}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="No. HP"
                  value={formData.phone}
                  onChange={handleInputChange('phone')}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="E-mel"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange('email')}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Lokasi"
                  value={formData.location}
                  onChange={handleInputChange('location')}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Kerjaya"
                  value={formData.kerjaya}
                  onChange={handleInputChange('kerjaya')}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Alamat"
                  value={formData.address}
                  onChange={handleInputChange('address')}
                  multiline
                  rows={2}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Kerjasama"
                  value={formData.kerjasama}
                  onChange={handleInputChange('kerjasama')}
                  multiline
                  rows={3}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Kehidupan Keluarga"
                  value={formData.kehidupankeluarga}
                  onChange={handleInputChange('kehidupankeluarga')}
                  multiline
                  rows={3}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Nota"
                  value={formData.notes}
                  onChange={handleInputChange('notes')}
                  multiline
                  rows={3}
                />
              </Grid>
            </Grid>

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5, mt: 3 }}>
              <Button
                variant="outlined"
                startIcon={<ArrowBackIcon />}
                onClick={() => navigate('/customer')}
                disabled={loading}
              >
                Batal
              </Button>
              <Button
                type="submit"
                variant="contained"
                startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <AddIcon />}
                disabled={loading || uploading}
              >
                {loading ? 'Menyimpan…' : 'Simpan Pelanggan'}
              </Button>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  )
}

export default CustomerAddPage
