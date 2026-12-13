import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  Typography,
} from '@mui/material'
import {
  Edit as EditIcon,
  Article as ArticleIcon,
  Add as AddIcon,
  LocationOnOutlined as LocationIcon,
  PhoneOutlined as PhoneIcon,
  EmailOutlined as EmailIcon,
  ChevronRight as ChevronRightIcon,
} from '@mui/icons-material'
import { customerAPI } from '../api/customer'
import { notesAPI } from '../api/notes'
import { authAPI } from '../api/auth'
import { PageHeader } from '../components/ui'

const CustomerProfilePage = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const [customer, setCustomer] = useState(null)
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchCustomerData = async () => {
      try {
        setLoading(true)
        setError(null)

        const token = authAPI.getToken()
        if (!token) {
          throw new Error('Sesi tamat. Sila log masuk semula.')
        }

        const customerData = await customerAPI.getCustomerById(id, token)
        setCustomer(customerData.data || customerData)

        try {
          const notesData = await notesAPI.getCustomerNotes(id, token)
          const list = notesData.data || notesData || []
          setNotes(Array.isArray(list) ? list : [])
        } catch {
          setNotes([])
        }
      } catch (err) {
        setError(err.message || 'Gagal memuatkan profil pelanggan.')
      } finally {
        setLoading(false)
      }
    }

    if (id) fetchCustomerData()
  }, [id])

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    )
  }

  if (error) {
    return (
      <Box>
        <PageHeader title="Profil Pelanggan" backTo="/customer" />
        <Alert severity="error">{error}</Alert>
      </Box>
    )
  }

  const infoItems = [
    { label: 'Lokasi', value: customer?.location },
    { label: 'Umur', value: customer?.age },
    { label: 'No. Telefon', value: customer?.phone },
    { label: 'E-mel', value: customer?.email },
    { label: 'Alamat', value: customer?.address, full: true },
    { label: 'Kerjaya', value: customer?.kerjaya, full: true },
    { label: 'Kerjasama', value: customer?.kerjasama, full: true },
    { label: 'Kehidupan Keluarga', value: customer?.kehidupanKeluarga, full: true },
    { label: 'Catatan', value: customer?.notes, full: true },
  ]

  return (
    <Box>
      <PageHeader
        title={customer?.name || 'Profil Pelanggan'}
        subtitle={customer?.location || 'Maklumat terperinci pelanggan'}
        backTo="/customer"
        actions={
          <>
            <Button
              variant="outlined"
              startIcon={<ArticleIcon />}
              onClick={() => navigate(`/customer-notes/${id}`)}
            >
              Nota ({notes.length})
            </Button>
            <Button
              variant="contained"
              startIcon={<EditIcon />}
              onClick={() => navigate(`/customer-edit/${id}`)}
            >
              Edit Profil
            </Button>
          </>
        }
      />

      <Grid container spacing={3}>
        {/* Left Summary Card */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent sx={{ textAlign: 'center', p: 3 }}>
              <Avatar
                src={customer?.avatarUrl}
                sx={{
                  width: 108,
                  height: 108,
                  mx: 'auto',
                  mb: 2,
                  bgcolor: 'brand.50',
                  color: 'primary.main',
                  fontSize: '2.5rem',
                  border: '3px solid',
                  borderColor: 'brand.100',
                }}
              >
                {customer?.name ? customer.name.charAt(0).toUpperCase() : 'C'}
              </Avatar>

              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                {customer?.name}
              </Typography>
              <Chip
                icon={<LocationIcon fontSize="small" />}
                label={customer?.location || 'Tiada lokasi'}
                size="small"
                sx={{ mt: 1, bgcolor: 'grey.50' }}
              />

              <Divider sx={{ my: 2.5 }} />

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, textAlign: 'left' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                  <PhoneIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                  <Typography variant="body2">{customer?.phone || 'Tiada no. telefon'}</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                  <EmailIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                  <Typography variant="body2" noWrap>{customer?.email || 'Tiada e-mel'}</Typography>
                </Box>
              </Box>

              <Divider sx={{ my: 2.5 }} />

              <Button
                fullWidth
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => navigate(`/customer-add-note/${id}`)}
              >
                Tambah Nota Pertemuan
              </Button>
            </CardContent>
          </Card>

          {/* Notes shortcut card */}
          <Card
            onClick={() => navigate(`/customer-notes/${id}`)}
            sx={{
              mt: 2,
              cursor: 'pointer',
              transition: 'box-shadow 0.15s ease',
              '&:hover': { boxShadow: 2, borderColor: 'brand.200' },
            }}
          >
            <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                  Log Pertemuan & Nota
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {notes.length} catatan direkodkan
                </Typography>
              </Box>
              <ChevronRightIcon color="action" />
            </CardContent>
          </Card>
        </Grid>

        {/* Right Details Card */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 2.5 }}>
                Maklumat Lengkap
              </Typography>
              <Grid container spacing={2.5}>
                {infoItems.map((item) => (
                  <Grid item xs={12} sm={item.full ? 12 : 6} key={item.label}>
                    <Box
                      sx={{
                        p: 1.75,
                        borderRadius: 2.5,
                        bgcolor: 'grey.25',
                        border: '1px solid',
                        borderColor: 'divider',
                      }}
                    >
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        {item.label}
                      </Typography>
                      <Typography variant="body1" sx={{ mt: 0.25, whiteSpace: 'pre-line' }}>
                        {item.value && item.value !== '-' ? item.value : 'Tidak dinyatakan'}
                      </Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}

export default CustomerProfilePage
