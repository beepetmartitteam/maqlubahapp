import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogContent,
  DialogTitle,
  InputAdornment,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Snackbar,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'
import { Search as SearchIcon, Add as AddIcon, ArrowForward as ArrowForwardIcon } from '@mui/icons-material'
import { todoListAPI } from '../api/todo-list'

export function CommandPaletteDialog({ open, onClose, allowedModules }) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  const items = useMemo(() => {
    const list = []
    allowedModules.forEach((mod) => {
      list.push({
        id: mod.id,
        label: mod.title,
        subtitle: mod.description,
        tag: mod.tag,
        color: mod.color,
        softBg: mod.softBg,
        icon: mod.icon,
        route: mod.route,
      })
      if (Array.isArray(mod.subRoutes)) {
        mod.subRoutes.forEach((sub) => {
          list.push({
            id: `${mod.id}-${sub.to}`,
            label: `${mod.title} — ${sub.label}`,
            subtitle: sub.to,
            tag: mod.tag,
            color: mod.color,
            softBg: mod.softBg,
            icon: sub.icon || mod.icon,
            route: sub.to,
          })
        })
      }
    })
    return list
  }, [allowedModules])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.tag.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q)
    )
  }, [items, query])

  const handleSelect = (route) => {
    setQuery('')
    onClose()
    navigate(route)
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
        <TextField
          autoFocus
          placeholder="Cari modul, halaman, atau tindakan..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" color="action" />
              </InputAdornment>
            ),
            endAdornment: (
              <InputAdornment position="end">
                <Chip label="ESC" size="small" variant="outlined" sx={{ fontSize: '0.68rem', height: 22 }} />
              </InputAdornment>
            ),
          }}
        />
      </Box>
      <DialogContent sx={{ p: 1.5, maxHeight: 360 }}>
        {filtered.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
            Tiada hasil ditemui untuk &ldquo;{query}&rdquo;
          </Typography>
        ) : (
          <List disablePadding sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            {filtered.map((item) => (
              <ListItemButton
                key={item.id}
                onClick={() => handleSelect(item.route)}
                sx={{ borderRadius: 2.5, py: 1 }}
              >
                <ListItemIcon sx={{ minWidth: 42 }}>
                  <Box
                    sx={{
                      width: 32,
                      height: 32,
                      borderRadius: 2,
                      bgcolor: item.softBg,
                      color: item.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {item.icon}
                  </Box>
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  secondary={item.subtitle}
                  primaryTypographyProps={{ fontSize: '0.875rem', fontWeight: 600 }}
                  secondaryTypographyProps={{ fontSize: '0.75rem', noWrap: true }}
                />
                <Chip
                  label={item.tag}
                  size="small"
                  sx={{ bgcolor: item.softBg, color: item.color, fontSize: '0.7rem', ml: 1 }}
                />
              </ListItemButton>
            ))}
          </List>
        )}
      </DialogContent>
    </Dialog>
  )
}

export function QuickAddDialog({ open, onClose, allowedModules, onTaskCreated }) {
  const navigate = useNavigate()
  const [taskText, setTaskText] = useState('')
  const [priority, setPriority] = useState('high')
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' })

  const hasTodo = allowedModules.some((m) => m.id === 'todo-list')
  const hasJualan = allowedModules.some((m) => m.id === 'jualan-sabun')
  const hasCustomer = allowedModules.some((m) => m.id === 'customer')

  const handleCreateTask = async (e) => {
    e.preventDefault()
    if (!taskText.trim()) return
    const token = localStorage.getItem('token')
    if (!token) return

    try {
      setSaving(true)
      const res = await todoListAPI.createTodoItem(token, {
        text: taskText.trim(),
        priority,
      })
      setTaskText('')
      onClose()
      setToast({ open: true, message: 'Tugas baru berjaya disimpan!', severity: 'success' })
      if (onTaskCreated && res?.data) {
        onTaskCreated(res.data)
      }
    } catch (err) {
      setToast({ open: true, message: err.message || 'Gagal menyimpan tugas', severity: 'error' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: 2,
              bgcolor: 'brand.50',
              color: 'primary.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <AddIcon fontSize="small" />
          </Box>
          Tambah Cepat
        </DialogTitle>
        <DialogContent sx={{ pt: 1 }}>
          <Stack spacing={2.5} sx={{ mt: 0.5 }}>
            {hasTodo && (
              <Box component="form" onSubmit={handleCreateTask}>
                <Typography variant="subtitle2" sx={{ mb: 1 }}>
                  Tugas Baru (Terus Simpan)
                </Typography>
                <Stack spacing={1.5}>
                  <TextField
                    autoFocus
                    placeholder="Contoh: Follow up pelanggan esok pagi"
                    value={taskText}
                    onChange={(e) => setTaskText(e.target.value)}
                  />
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                    <ToggleButtonGroup
                      size="small"
                      exclusive
                      value={priority}
                      onChange={(_, val) => val && setPriority(val)}
                    >
                      <ToggleButton value="high">Penting</ToggleButton>
                      <ToggleButton value="medium">Sederhana</ToggleButton>
                      <ToggleButton value="low">Rendah</ToggleButton>
                    </ToggleButtonGroup>
                    <Button
                      type="submit"
                      variant="contained"
                      disabled={saving || !taskText.trim()}
                    >
                      {saving ? 'Menyimpan...' : 'Simpan'}
                    </Button>
                  </Box>
                </Stack>
              </Box>
            )}

            {(hasJualan || hasCustomer) && (
              <Box sx={{ pt: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                  Atau terus ke borang modul:
                </Typography>
                <Stack direction="row" spacing={1}>
                  {hasJualan && (
                    <Button
                      fullWidth
                      variant="outlined"
                      endIcon={<ArrowForwardIcon fontSize="small" />}
                      onClick={() => {
                        onClose()
                        navigate('/jualan-sabun')
                      }}
                    >
                      Rekod Jualan
                    </Button>
                  )}
                  {hasCustomer && (
                    <Button
                      fullWidth
                      variant="outlined"
                      endIcon={<ArrowForwardIcon fontSize="small" />}
                      onClick={() => {
                        onClose()
                        navigate('/customer-add')
                      }}
                    >
                      Pelanggan
                    </Button>
                  )}
                </Stack>
              </Box>
            )}
          </Stack>
        </DialogContent>
      </Dialog>

      <Snackbar
        open={toast.open}
        autoHideDuration={2600}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert severity={toast.severity} variant="filled" sx={{ borderRadius: 2.5 }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </>
  )
}
