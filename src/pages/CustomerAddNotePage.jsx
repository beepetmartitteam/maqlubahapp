import { useState, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  IconButton,
  TextField,
  Typography,
} from '@mui/material'
import {
  ArrowBack as ArrowBackIcon,
  AddPhotoAlternateOutlined as AddPhotoIcon,
  Close as CloseIcon,
  Send as SendIcon,
} from '@mui/icons-material'
import { notesAPI } from '../api/notes'
import { authAPI } from '../api/auth'
import { uploadMultipleToCloudinary } from '../utils/cloudinary'
import { PageHeader } from '../components/ui'

const CustomerAddNotePage = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const fileInputRef = useRef(null)

  const [noteForm, setNoteForm] = useState({
    caption: '',
    note: '',
    images: [],
  })
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState(null)

  const handleImageUpload = (event) => {
    const files = Array.from(event.target.files || [])
    const newImages = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
      id: Date.now() + Math.random(),
    }))

    setNoteForm((prev) => ({
      ...prev,
      images: [...prev.images, ...newImages],
    }))
  }

  const removeImage = (imageId) => {
    setNoteForm((prev) => ({
      ...prev,
      images: prev.images.filter((img) => img.id !== imageId),
    }))
  }

  const handleInputChange = (field) => (event) => {
    setNoteForm((prev) => ({
      ...prev,
      [field]: event.target.value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!noteForm.caption && !noteForm.note && noteForm.images.length === 0) {
      return
    }

    try {
      setLoading(true)
      setUploading(true)
      setError(null)

      const token = authAPI.getToken()
      if (!token) {
        throw new Error('Sesi tamat. Sila log masuk semula.')
      }

      let uploadedImages = []
      if (noteForm.images.length > 0) {
        const imageFiles = noteForm.images.filter((img) => img.file).map((img) => img.file)
        if (imageFiles.length > 0) {
          const uploaded = await uploadMultipleToCloudinary(imageFiles)
          uploadedImages = uploaded.map((img) => img.url)
        }
      }

      await notesAPI.createCustomerNote(
        id,
        {
          caption: noteForm.caption || '-',
          note: noteForm.note || '',
          images: uploadedImages,
        },
        token
      )

      navigate(`/customer-notes/${id}`)
    } catch (err) {
      setError(err.message || 'Gagal menyimpan nota.')
    } finally {
      setLoading(false)
      setUploading(false)
    }
  }

  const hasContent = Boolean(noteForm.caption.trim() || noteForm.note.trim() || noteForm.images.length > 0)

  return (
    <Box sx={{ maxWidth: 720, mx: 'auto' }}>
      <PageHeader
        title="Tambah Nota Pertemuan"
        subtitle="Rekod ringkasan perjumpaan dan lampirkan gambar"
        backTo={`/customer-notes/${id}`}
      />

      <Card>
        <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
          <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            {error && <Alert severity="error">{error}</Alert>}

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageUpload}
              accept="image/*"
              multiple
              style={{ display: 'none' }}
            />

            <Box>
              <Typography variant="subtitle2" sx={{ mb: 1 }}>
                Gambar Lampiran
              </Typography>

              {noteForm.images.length > 0 && (
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))',
                    gap: 1.5,
                    mb: 2,
                  }}
                >
                  {noteForm.images.map((image) => (
                    <Box key={image.id} sx={{ position: 'relative', aspectRatio: '1/1' }}>
                      <Box
                        component="img"
                        src={image.preview}
                        alt="Pratonton"
                        sx={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          borderRadius: 2,
                          border: '1px solid',
                          borderColor: 'divider',
                        }}
                      />
                      <IconButton
                        size="small"
                        onClick={() => removeImage(image.id)}
                        sx={{
                          position: 'absolute',
                          top: 4,
                          right: 4,
                          bgcolor: 'rgba(0,0,0,0.65)',
                          color: '#fff',
                          '&:hover': { bgcolor: 'error.main' },
                        }}
                      >
                        <CloseIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  ))}
                </Box>
              )}

              <Button
                variant="outlined"
                startIcon={<AddPhotoIcon />}
                onClick={() => fileInputRef.current?.click()}
                disabled={loading}
              >
                Pilih Gambar
              </Button>
            </Box>

            <TextField
              label="Tajuk Nota"
              value={noteForm.caption}
              onChange={handleInputChange('caption')}
              placeholder="Contoh: Perjumpaan susulan"
            />

            <TextField
              label="Kandungan Nota"
              value={noteForm.note}
              onChange={handleInputChange('note')}
              multiline
              rows={5}
              placeholder="Tulis catatan pertemuan di sini..."
            />

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5, pt: 1 }}>
              <Button
                variant="outlined"
                startIcon={<ArrowBackIcon />}
                onClick={() => navigate(`/customer-notes/${id}`)}
                disabled={loading}
              >
                Batal
              </Button>
              <Button
                type="submit"
                variant="contained"
                startIcon={loading || uploading ? <CircularProgress size={16} color="inherit" /> : <SendIcon />}
                disabled={loading || uploading || !hasContent}
              >
                {uploading ? 'Memuat naik…' : loading ? 'Menyimpan…' : 'Simpan Nota'}
              </Button>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  )
}

export default CustomerAddNotePage
