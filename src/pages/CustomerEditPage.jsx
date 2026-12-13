import { useState, useRef, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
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
  ArrowBack as ArrowBackIcon,
  PhotoCamera as PhotoIcon,
  Save as SaveIcon,
} from '@mui/icons-material'
import { customerAPI } from '../api/customer'
import { authAPI } from '../api/auth'
import { uploadToCloudinary } from '../utils/cloudinary'
import { PageHeader } from '../components/ui'

const CustomerEditPage = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const fileInputRef = useRef(null)

  const [customer, setCustomer] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [uploading, setUploading] = useState(false)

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

  useEffect(() => {
    const fetchCustomerData = async () => {
      try {
        setLoading(true)
        setError(null)

        const token = authAPI.getToken()
        if (!token) {
          throw new Error('Sesi tamat. Sila log masuk semula.')
        }

        const response = await customerAPI.getCustomerById(id, token)
        const customerData = response.data || response
        setCustomer(customerData)

        setFormData({
          name: customerData.name || '',
          location: customerData.location || '',
          umur: customerData.age || '',
          address: customerData.address || '',
          phone: customerData.phone || '',
          email: customerData.email || '',
          kerjaya: customerData.kerjaya || '',
          kerjasama: customerData.kerjasama || '',
          kehidupankeluarga: customerData.kehidupanKeluarga || '',
          notes: customerData.notes || '',
        })

        if (customerData.avatarUrl) {
          setImagePreview(customerData.avatarUrl)
        }
      } catch (err) {
        setError(err.message || 'Gagal memuatkan maklumat pelanggan.')
      } finally {
        setLoading(false)
      }
    }

    if (id) fetchCustomerData()
  }, [id])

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
      setSaving(true)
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
        phone: formData.phone,
        email: formData.email,
        kerjaya: formData.kerjaya || '-',
        kerjasama: formData.kerjasama || '-',
        kehidupanKeluarga: formData.kehidupankeluarga || '-',
        notes: formData.notes || '-',
      }

      const images = imagePreview ? [imagePreview] : customer?.avatarUrl ? [customer.avatarUrl] : []
      await customerAPI.updateCustomer(id, customerData, token, images)
      navigate(`/customer-profile/${id}`)
    } catch (err) {
      setError(err.message || 'Gagal mengemas kini pelanggan.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box sx={{ maxWidth: 840, mx: 'auto' }}>
      <PageHeader
        title="Edit Pelanggan"
        subtitle={customer?.name || 'Kemas kini maklumat pelanggan'}
        backTo={`/customer-profile/${id}`}
      />

      <Card>
        <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
          <Box component="form" onSubmit={handleSubmit}>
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
                  Tekan untuk menukar gambar profil pelanggan.
                </Typography>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<PhotoIcon />}
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {uploading ? 'Memuat naik…' : 'Tukar Gambar'}
                </Button>
              </Box>
            </Box>

            <Divider sx={{ mb: 3 }} />

            {error && (
              <Alert severity="error" sx={{ mb: 2.5 }}>
                {error}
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
                  label="No. Telefon"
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
                  label="Catatan"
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
                onClick={() => navigate(`/customer-profile/${id}`)}
                disabled={saving}
              >
                Batal
              </Button>
              <Button
                type="submit"
                variant="contained"
                startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
                disabled={saving || uploading}
              >
                {saving ? 'Menyimpan…' : 'Simpan Perubahan'}
              </Button>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  )
}

export default CustomerEditPage
