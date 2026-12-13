import { useState, useEffect, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Dialog,
  DialogContent,
  Grid,
  IconButton,
  Tooltip,
  Typography,
} from '@mui/material'
import {
  Add as AddIcon,
  Close as CloseIcon,
  DeleteOutline as DeleteIcon,
  ArticleOutlined as NoteIcon,
} from '@mui/icons-material'
import { notesAPI } from '../api/notes'
import { authAPI } from '../api/auth'
import { API_BASE_URL } from '../utils/api'
import { PageHeader, EmptyState, ConfirmDialog } from '../components/ui'

const resolveImageUrl = (image) => {
  if (!image) return ''
  if (image.startsWith('http')) return image
  const hostBase = API_BASE_URL.replace(/\/api\/?$/, '')
  return `${hostBase}${image}`
}

const CustomerNotesPage = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [currentUser, setCurrentUser] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [previewImg, setPreviewImg] = useState(null)

  const fetchNotes = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const token = authAPI.getToken()
      if (!token) {
        navigate('/login')
        return
      }
      setCurrentUser(authAPI.getCurrentUser())
      const response = await notesAPI.getCustomerNotes(id, token)
      const notesData = response.data || response || []
      setNotes(Array.isArray(notesData) ? notesData : [])
    } catch (err) {
      setError(err.message || 'Gagal memuatkan nota pelanggan.')
    } finally {
      setLoading(false)
    }
  }, [id, navigate])

  useEffect(() => {
    if (!id) return
    let active = true
    const load = async () => {
      try {
        setError(null)
        const token = authAPI.getToken()
        if (!token) {
          navigate('/login')
          return
        }
        setCurrentUser(authAPI.getCurrentUser())
        const response = await notesAPI.getCustomerNotes(id, token)
        const notesData = response.data || response || []
        if (active) setNotes(Array.isArray(notesData) ? notesData : [])
      } catch (err) {
        if (active) setError(err.message || 'Gagal memuatkan nota pelanggan.')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => { active = false }
  }, [id, navigate])

  const handleConfirmDelete = async () => {
    if (!deleteId) return
    try {
      setDeleting(true)
      const token = authAPI.getToken()
      if (!token) return
      await notesAPI.deleteNote(deleteId, token)
      setDeleteId(null)
      await fetchNotes()
    } catch (err) {
      setError('Gagal memadam nota: ' + (err.message || ''))
      setDeleteId(null)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <Box>
      <PageHeader
        title="Nota Pertemuan"
        subtitle="Log perjumpaan dan lampiran gambar pelanggan"
        backTo={`/customer-profile/${id}`}
        actions={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate(`/customer-add-note/${id}`)}
          >
            Tambah Nota
          </Button>
        }
      />

      {error && (
        <Alert severity="error" sx={{ mb: 2.5 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : notes.length === 0 ? (
        <EmptyState
          icon={<NoteIcon />}
          title="Belum ada nota pertemuan"
          description="Tambahkan nota pertama untuk merekod perjumpaan atau gambar bersama pelanggan ini."
          action={
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => navigate(`/customer-add-note/${id}`)}
            >
              Tambah Nota
            </Button>
          }
        />
      ) : (
        <Grid container spacing={2.5}>
          {notes.map((note) => {
            const images = Array.isArray(note.images) ? note.images : []
            const authorName = note.user
              ? [note.user.firstName, note.user.lastName].filter(Boolean).join(' ') ||
                note.user.email ||
                'Pengguna'
              : null

            return (
              <Grid item xs={12} md={6} key={note.id}>
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <CardContent sx={{ flex: 1, p: 2.5 }}>
                    {/* Author & Actions Header */}
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        mb: 1.5,
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                        <Avatar sx={{ width: 32, height: 32, bgcolor: 'brand.50', color: 'primary.main', fontSize: 13 }}>
                          {authorName ? authorName.charAt(0).toUpperCase() : 'N'}
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle2" sx={{ lineHeight: 1.2 }}>
                            {authorName || 'Catatan'}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {new Date(note.created_at).toLocaleDateString('id-ID', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </Typography>
                        </Box>
                      </Box>

                      {currentUser && note.userId === currentUser.id && (
                        <Tooltip title="Padam nota">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => setDeleteId(note.id)}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Box>

                    {note.caption && note.caption !== '-' && (
                      <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.75 }}>
                        {note.caption}
                      </Typography>
                    )}

                    {note.note && (
                      <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'pre-line', mb: images.length > 0 ? 2 : 0 }}>
                        {note.note}
                      </Typography>
                    )}

                    {images.length > 0 && (
                      <Box
                        sx={{
                          display: 'grid',
                          gridTemplateColumns: images.length === 1 ? '1fr' : 'repeat(2, 1fr)',
                          gap: 1,
                        }}
                      >
                        {images.map((img, idx) => {
                          const src = resolveImageUrl(img)
                          return (
                            <Box
                              key={idx}
                              component="img"
                              src={src}
                              alt={`${note.caption || 'Gambar nota'} ${idx + 1}`}
                              onClick={() => setPreviewImg(src)}
                              sx={{
                                width: '100%',
                                height: images.length === 1 ? 200 : 120,
                                objectFit: 'cover',
                                borderRadius: 2,
                                cursor: 'pointer',
                                border: '1px solid',
                                borderColor: 'divider',
                              }}
                            />
                          )
                        })}
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            )
          })}
        </Grid>
      )}

      {/* Image Lightbox */}
      <Dialog open={Boolean(previewImg)} onClose={() => setPreviewImg(null)} maxWidth="md">
        <Box sx={{ position: 'relative', bgcolor: '#000' }}>
          <IconButton
            onClick={() => setPreviewImg(null)}
            sx={{ position: 'absolute', top: 8, right: 8, color: '#fff', bgcolor: 'rgba(0,0,0,0.5)' }}
          >
            <CloseIcon />
          </IconButton>
          <DialogContent sx={{ p: 0 }}>
            {previewImg && (
              <Box
                component="img"
                src={previewImg}
                alt="Pratonton"
                sx={{ maxWidth: '100%', maxHeight: '80vh', display: 'block' }}
              />
            )}
          </DialogContent>
        </Box>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Padam Nota"
        description="Adakah anda pasti mahu memadam nota ini?"
        confirmLabel="Padam"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteId(null)}
      />
    </Box>
  )
}

export default CustomerNotesPage
