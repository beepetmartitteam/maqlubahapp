import { useEffect, useMemo, useState } from 'react'
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Snackbar,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'
import {
  Add as AddIcon,
  AdminPanelSettings as AdminIcon,
  DeleteOutline as DeleteIcon,
  EditOutlined as EditIcon,
  Group as GroupIcon,
  Key as KeyIcon,
  Search as SearchIcon,
  VerifiedUser as LeaderBadgeIcon,
} from '@mui/icons-material'
import { apiFetch, getStoredUser } from '../utils/api'
import { EmptyState, PageHeader, StatCard } from '../components/ui'
import { NAV_MODULES } from '../config/navigation'

const ASSIGNABLE_MODULES = NAV_MODULES.filter((m) => !m.adminOnly)

const EMPTY_FORM = {
  id: null,
  email: '',
  password: '',
  firstName: '',
  lastName: '',
  phone: '',
  location: '',
  role: 'user',
  allMenus: true,
  selectedMenus: ASSIGNABLE_MODULES.map((m) => m.id),
}

export default function UserManagementPage() {
  const currentUser = getStoredUser()

  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [roleFilter, setRoleFilter] = useState('ALL')
  const [searchQuery, setSearchQuery] = useState('')

  const [formDialog, setFormDialog] = useState({ open: false, ...EMPTY_FORM })
  const [saving, setSaving] = useState(false)

  const [passwordDialog, setPasswordDialog] = useState({
    open: false,
    user: null,
    password: '',
    saving: false,
  })

  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    user: null,
    deleting: false,
  })

  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' })

  const showToast = (message, severity = 'success') => {
    setToast({ open: true, message, severity })
  }

  const refreshUsers = async () => {
    try {
      const res = await apiFetch('/users')
      setUsers(res?.data || [])
    } catch (err) {
      showToast(err.message || 'Gagal memuatkan senarai user', 'error')
    }
  }

  useEffect(() => {
    let active = true
    apiFetch('/users')
      .then((res) => {
        if (active) setUsers(res?.data || [])
      })
      .catch((err) => {
        if (active) showToast(err.message || 'Gagal memuatkan senarai user', 'error')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return users.filter((u) => {
      if (roleFilter !== 'ALL' && u.role !== roleFilter) return false
      if (!q) return true
      const fullName = `${u.firstName || ''} ${u.lastName || ''}`.toLowerCase()
      const leaderLabels = (u.leaderOf || []).map((f) => f.label.toLowerCase()).join(' ')
      return (
        fullName.includes(q) ||
        (u.email || '').toLowerCase().includes(q) ||
        leaderLabels.includes(q)
      )
    })
  }, [users, roleFilter, searchQuery])

  const stats = useMemo(() => {
    const total = users.length
    const admins = users.filter((u) => u.role === 'admin').length
    const leaders = users.filter((u) => (u.leaderOf || []).length > 0).length
    return { total, admins, leaders }
  }, [users])

  const openCreateDialog = () => {
    setFormDialog({ open: true, ...EMPTY_FORM })
  }

  const openEditDialog = (u) => {
    const isAll = !u.allowed_menu || u.allowed_menu === 'all'
    const parsedMenus = isAll
      ? ASSIGNABLE_MODULES.map((m) => m.id)
      : String(u.allowed_menu || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)

    setFormDialog({
      open: true,
      id: u.id,
      email: u.email || '',
      password: '',
      firstName: u.firstName || '',
      lastName: u.lastName || '',
      phone: u.phone || '',
      location: u.location || '',
      role: u.role || 'user',
      allMenus: isAll,
      selectedMenus: parsedMenus,
    })
  }

  const toggleMenuId = (id) => {
    setFormDialog((prev) => {
      const exists = prev.selectedMenus.includes(id)
      const next = exists
        ? prev.selectedMenus.filter((x) => x !== id)
        : [...prev.selectedMenus, id]
      return { ...prev, selectedMenus: next }
    })
  }

  const handleSaveUser = async (e) => {
    e.preventDefault()
    const allowedMenuValue = formDialog.allMenus
      ? 'all'
      : formDialog.selectedMenus.join(',')

    try {
      setSaving(true)
      if (formDialog.id) {
        await apiFetch(`/users/${formDialog.id}`, {
          method: 'PUT',
          body: JSON.stringify({
            firstName: formDialog.firstName,
            lastName: formDialog.lastName,
            phone: formDialog.phone,
            location: formDialog.location,
            role: formDialog.role,
            allowed_menu: allowedMenuValue,
          }),
        })
        showToast('Maklumat user dikemas kini')
      } else {
        await apiFetch('/users', {
          method: 'POST',
          body: JSON.stringify({
            email: formDialog.email,
            password: formDialog.password,
            firstName: formDialog.firstName,
            lastName: formDialog.lastName,
            phone: formDialog.phone,
            location: formDialog.location,
            role: formDialog.role,
            allowed_menu: allowedMenuValue,
          }),
        })
        showToast('User baru berjaya dicipta')
      }
      setFormDialog({ open: false, ...EMPTY_FORM })
      await refreshUsers()
    } catch (err) {
      showToast(err.message || 'Gagal menyimpan user', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleResetPassword = async (e) => {
    e.preventDefault()
    if (!passwordDialog.user) return
    try {
      setPasswordDialog((prev) => ({ ...prev, saving: true }))
      await apiFetch(`/users/${passwordDialog.user.id}/password`, {
        method: 'PUT',
        body: JSON.stringify({ password: passwordDialog.password }),
      })
      showToast(`Kata laluan untuk ${passwordDialog.user.email} dikemas kini`)
      setPasswordDialog({ open: false, user: null, password: '', saving: false })
    } catch (err) {
      showToast(err.message || 'Gagal menetapkan semula kata laluan', 'error')
      setPasswordDialog((prev) => ({ ...prev, saving: false }))
    }
  }

  const handleDeleteUser = async () => {
    if (!deleteDialog.user) return
    try {
      setDeleteDialog((prev) => ({ ...prev, deleting: true }))
      await apiFetch(`/users/${deleteDialog.user.id}`, { method: 'DELETE' })
      showToast('User berjaya dipadam')
      setDeleteDialog({ open: false, user: null, deleting: false })
      await refreshUsers()
    } catch (err) {
      showToast(err.message || 'Gagal memadam user', 'error')
      setDeleteDialog((prev) => ({ ...prev, deleting: false }))
    }
  }

  return (
    <Box>
      <PageHeader
        title="Pengurusan User"
        subtitle="Urus akaun pengguna, peranan Admin/User, akses menu & tetapan semula kata laluan"
        badge="Admin Sahaja"
        actions={
          <Button variant="contained" size="small" startIcon={<AddIcon />} onClick={openCreateDialog}>
            Tambah User
          </Button>
        }
      />

      {/* Summary KPI */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={4}>
          <StatCard label="Jumlah User" value={stats.total} icon={<GroupIcon fontSize="small" />} />
        </Grid>
        <Grid item xs={6} sm={4}>
          <StatCard
            label="Admin"
            value={stats.admins}
            icon={<AdminIcon fontSize="small" />}
            color="#0F6E4F"
            softBg="#E6F4EE"
          />
        </Grid>
        <Grid item xs={6} sm={4}>
          <StatCard
            label="Ketua Kumpulan"
            value={stats.leaders}
            icon={<LeaderBadgeIcon fontSize="small" />}
            color="#1A6DB5"
            softBg="#E8F1FA"
          />
        </Grid>
      </Grid>

      {/* Filter Bar */}
      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={4}>
              <TextField
                select
                label="Peranan"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
              >
                <MenuItem value="ALL">Semua Peranan ({users.length})</MenuItem>
                <MenuItem value="admin">Admin</MenuItem>
                <MenuItem value="user">User / Ketua Kumpulan</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={8}>
              <TextField
                placeholder="Cari nama, email atau kumpulan..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" color="action" />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card sx={{ overflow: 'hidden' }}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress />
          </Box>
        ) : filteredUsers.length === 0 ? (
          <Box sx={{ p: 3 }}>
            <EmptyState
              icon={<GroupIcon fontSize="large" />}
              title="Tiada user ditemui"
              description="Cuba tukar tapisan peranan atau kata kunci carian."
            />
          </Box>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Pengguna</TableCell>
                  <TableCell>Peranan</TableCell>
                  <TableCell>Ketua Kumpulan</TableCell>
                  <TableCell>Akses Modul</TableCell>
                  <TableCell align="right">Tindakan</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredUsers.map((u) => {
                  const fullName =
                    [u.firstName, u.lastName].filter(Boolean).join(' ').trim() || u.email
                  const isSelf = Number(u.id) === Number(currentUser?.id)
                  const initials = fullName.slice(0, 2).toUpperCase()
                  const isAll = !u.allowed_menu || u.allowed_menu === 'all'
                  const menuIds = isAll
                    ? []
                    : String(u.allowed_menu)
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean)

                  return (
                    <TableRow key={u.id} hover>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <Avatar
                            src={u.avatarUrl}
                            sx={{
                              width: 34,
                              height: 34,
                              bgcolor: u.role === 'admin' ? 'primary.main' : 'grey.300',
                              color: u.role === 'admin' ? '#fff' : 'text.primary',
                              fontSize: '0.78rem',
                            }}
                          >
                            {initials}
                          </Avatar>
                          <Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                {fullName}
                              </Typography>
                              {isSelf && <Chip label="Anda" size="small" variant="outlined" />}
                            </Box>
                            <Typography variant="caption" color="text.secondary">
                              {u.email}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>

                      <TableCell>
                        <Chip
                          size="small"
                          label={u.role === 'admin' ? 'Admin' : 'User'}
                          color={u.role === 'admin' ? 'primary' : 'default'}
                          variant={u.role === 'admin' ? 'filled' : 'outlined'}
                        />
                      </TableCell>

                      <TableCell>
                        {(u.leaderOf || []).length === 0 ? (
                          <Typography variant="caption" color="text.disabled">
                            —
                          </Typography>
                        ) : (
                          <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                            {u.leaderOf.map((f) => (
                              <Chip
                                key={f.id}
                                size="small"
                                label={f.label}
                                color="success"
                                variant="outlined"
                              />
                            ))}
                          </Stack>
                        )}
                      </TableCell>

                      <TableCell>
                        {isAll ? (
                          <Chip size="small" label="Semua Modul" color="info" variant="outlined" />
                        ) : menuIds.length === 0 ? (
                          <Typography variant="caption" color="error">
                            Tiada Akses
                          </Typography>
                        ) : (
                          <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                            {menuIds.map((id) => {
                              const mod = ASSIGNABLE_MODULES.find((m) => m.id === id)
                              return (
                                <Chip
                                  key={id}
                                  size="small"
                                  label={mod ? mod.shortTitle : id}
                                  variant="outlined"
                                />
                              )
                            })}
                          </Stack>
                        )}
                      </TableCell>

                      <TableCell align="right">
                        <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                          <Tooltip title="Edit User & Akses">
                            <IconButton size="small" onClick={() => openEditDialog(u)}>
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Reset Kata Laluan">
                            <IconButton
                              size="small"
                              color="warning"
                              onClick={() =>
                                setPasswordDialog({
                                  open: true,
                                  user: u,
                                  password: '',
                                  saving: false,
                                })
                              }
                            >
                              <KeyIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title={isSelf ? 'Tidak boleh padam diri sendiri' : 'Padam User'}>
                            <span>
                              <IconButton
                                size="small"
                                color="error"
                                disabled={isSelf}
                                onClick={() =>
                                  setDeleteDialog({ open: true, user: u, deleting: false })
                                }
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </span>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>

      {/* Add / Edit User Dialog */}
      <Dialog
        open={formDialog.open}
        onClose={() => setFormDialog({ open: false, ...EMPTY_FORM })}
        fullWidth
        maxWidth="sm"
      >
        <Box component="form" onSubmit={handleSaveUser}>
          <DialogTitle>
            {formDialog.id ? 'Edit User & Akses Menu' : 'Tambah User Baru'}
          </DialogTitle>
          <Divider />
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 0.5 }}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    required
                    disabled={Boolean(formDialog.id)}
                    type="email"
                    label="Email"
                    value={formDialog.email}
                    onChange={(e) => setFormDialog((p) => ({ ...p, email: e.target.value }))}
                  />
                </Grid>
                {!formDialog.id ? (
                  <Grid item xs={12} sm={6}>
                    <TextField
                      required
                      type="password"
                      label="Kata Laluan (min. 6 aksara)"
                      value={formDialog.password}
                      onChange={(e) => setFormDialog((p) => ({ ...p, password: e.target.value }))}
                    />
                  </Grid>
                ) : (
                  <Grid item xs={12} sm={6}>
                    <TextField
                      select
                      label="Peranan"
                      value={formDialog.role}
                      disabled={Number(formDialog.id) === Number(currentUser?.id)}
                      onChange={(e) => setFormDialog((p) => ({ ...p, role: e.target.value }))}
                    >
                      <MenuItem value="user">User / Ketua Kumpulan</MenuItem>
                      <MenuItem value="admin">Admin</MenuItem>
                    </TextField>
                  </Grid>
                )}
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Nama Pertama"
                    value={formDialog.firstName}
                    onChange={(e) => setFormDialog((p) => ({ ...p, firstName: e.target.value }))}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Nama Akhir"
                    value={formDialog.lastName}
                    onChange={(e) => setFormDialog((p) => ({ ...p, lastName: e.target.value }))}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="No. Telefon"
                    value={formDialog.phone}
                    onChange={(e) => setFormDialog((p) => ({ ...p, phone: e.target.value }))}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Lokasi"
                    value={formDialog.location}
                    onChange={(e) => setFormDialog((p) => ({ ...p, location: e.target.value }))}
                  />
                </Grid>
                {!formDialog.id && (
                  <Grid item xs={12}>
                    <TextField
                      select
                      label="Peranan"
                      value={formDialog.role}
                      onChange={(e) => setFormDialog((p) => ({ ...p, role: e.target.value }))}
                    >
                      <MenuItem value="user">User / Ketua Kumpulan</MenuItem>
                      <MenuItem value="admin">Admin</MenuItem>
                    </TextField>
                  </Grid>
                )}
              </Grid>

              <Divider />

              <Box>
                <FormControlLabel
                  control={
                    <Switch
                      checked={formDialog.allMenus}
                      onChange={(e) =>
                        setFormDialog((p) => ({ ...p, allMenus: e.target.checked }))
                      }
                    />
                  }
                  label="Akses Semua Modul (all)"
                />

                {!formDialog.allMenus && (
                  <Box
                    sx={{
                      mt: 1,
                      p: 1.5,
                      borderRadius: 2,
                      border: '1px solid',
                      borderColor: 'divider',
                      display: 'grid',
                      gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                      gap: 0.5,
                    }}
                  >
                    {ASSIGNABLE_MODULES.map((m) => (
                      <FormControlLabel
                        key={m.id}
                        control={
                          <Checkbox
                            size="small"
                            checked={formDialog.selectedMenus.includes(m.id)}
                            onChange={() => toggleMenuId(m.id)}
                          />
                        }
                        label={m.title}
                      />
                    ))}
                  </Box>
                )}
              </Box>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setFormDialog({ open: false, ...EMPTY_FORM })}>Batal</Button>
            <Button type="submit" variant="contained" disabled={saving}>
              {saving ? 'Menyimpan...' : 'Simpan'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Reset Password Dialog */}
      <Dialog
        open={passwordDialog.open}
        onClose={() => setPasswordDialog({ open: false, user: null, password: '', saving: false })}
        fullWidth
        maxWidth="xs"
      >
        <Box component="form" onSubmit={handleResetPassword}>
          <DialogTitle>Reset Kata Laluan</DialogTitle>
          <DialogContent>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Tetapkan kata laluan baru untuk <strong>{passwordDialog.user?.email}</strong>
            </Typography>
            <TextField
              autoFocus
              required
              type="password"
              label="Kata Laluan Baru (min. 6 aksara)"
              value={passwordDialog.password}
              onChange={(e) =>
                setPasswordDialog((prev) => ({ ...prev, password: e.target.value }))
              }
            />
          </DialogContent>
          <DialogActions>
            <Button
              onClick={() =>
                setPasswordDialog({ open: false, user: null, password: '', saving: false })
              }
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="contained"
              color="warning"
              disabled={passwordDialog.saving || passwordDialog.password.length < 6}
            >
              {passwordDialog.saving ? 'Menyimpan...' : 'Reset Kata Laluan'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, user: null, deleting: false })}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Padam User?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            Adakah anda pasti mahu memadam akaun <strong>{deleteDialog.user?.email}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, user: null, deleting: false })}>
            Batal
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleDeleteUser}
            disabled={deleteDialog.deleting}
          >
            {deleteDialog.deleting ? 'Memadam...' : 'Padam'}
          </Button>
        </DialogActions>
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
    </Box>
  )
}
