import { useState, useEffect, useMemo, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { authAPI } from '../api/auth'
import { customerAPI } from '../api/customer'
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Snackbar,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'
import {
  Search as SearchIcon,
  Add as AddIcon,
  Article as ArticleIcon,
  DeleteOutline as DeleteIcon,
  LocationOnOutlined as LocationIcon,
  PeopleAltOutlined as CustomerIcon,
  ArrowForward as ArrowForwardIcon,
} from '@mui/icons-material'
import { PageHeader, EmptyState, ConfirmDialog } from '../components/ui'

const CustomerPageList = () => {
  const navigate = useNavigate()
  const [allGroups, setAllGroups] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedUser, setSelectedUser] = useState('')
  const [users, setUsers] = useState([])
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [snackMsg, setSnackMsg] = useState('')

  const getCurrentUserId = () => {
    try {
      const token = authAPI.getToken()
      if (token) {
        const payload = JSON.parse(atob(token.split('.')[1]))
        return payload.userId
      }
    } catch {
      return null
    }
    return null
  }

  const currentUserId = getCurrentUserId()

  const extractUsers = (groups) => {
    const allUsersFromGroups = groups.flatMap((group) =>
      (group.customers || []).map((c) => c.user).filter(Boolean)
    )
    const uniqueUsersMap = new Map()
    allUsersFromGroups.forEach((user) => {
      if (user && !uniqueUsersMap.has(user.id)) {
        uniqueUsersMap.set(user.id, {
          title: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email,
          userId: user.id,
        })
      }
    })
    return Array.from(uniqueUsersMap.values())
  }

  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      if (authAPI.isAuthenticated()) {
        const token = authAPI.getToken()
        const response = await customerAPI.getCustomers(token)
        const customerData = response.data || response || []
        setAllGroups(Array.isArray(customerData) ? customerData : [])
        setUsers(extractUsers(Array.isArray(customerData) ? customerData : []))
      } else {
        setAllGroups([])
        setUsers([])
      }
    } catch (err) {
      setError(err.message || 'Gagal memuatkan senarai pelanggan.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        setError(null)
        if (authAPI.isAuthenticated()) {
          const token = authAPI.getToken()
          const response = await customerAPI.getCustomers(token)
          const customerData = response.data || response || []
          if (!active) return
          const list = Array.isArray(customerData) ? customerData : []
          setAllGroups(list)
          setUsers(extractUsers(list))
        } else {
          setAllGroups([])
          setUsers([])
        }
      } catch (err) {
        if (active) setError(err.message || 'Gagal memuatkan senarai pelanggan.')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => { active = false }
  }, [])

  const filteredGroups = useMemo(() => {
    let groups = allGroups

    if (selectedUser !== '') {
      groups = groups.filter((group) =>
        (group.customers || []).some((c) => c.user?.id === parseInt(selectedUser, 10))
      )
    }

    if (searchTerm.trim() !== '') {
      const q = searchTerm.toLowerCase()
      groups = groups
        .map((group) => ({
          ...group,
          customers: (group.customers || []).filter(
            (c) =>
              (c.name || '').toLowerCase().includes(q) ||
              (c.location || '').toLowerCase().includes(q) ||
              (c.phone || '').toLowerCase().includes(q)
          ),
        }))
        .filter((group) => group.customers.length > 0)
    }

    return groups
  }, [allGroups, selectedUser, searchTerm])

  const totalCount = useMemo(
    () => filteredGroups.reduce((sum, g) => sum + (g.customers?.length || 0), 0),
    [filteredGroups]
  )

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    try {
      setDeleting(true)
      const token = authAPI.getToken()
      await customerAPI.deleteCustomer(deleteTarget.id, token)
      setDeleteTarget(null)
      setSnackMsg('Pelanggan berjaya dipadam.')
      await fetchCustomers()
    } catch (err) {
      setError('Gagal memadam pelanggan: ' + (err.message || ''))
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <Box>
      <PageHeader
        title="Pelanggan"
        subtitle="Pantau profil pelanggan dan rekod nota pertemuan"
        badge={
          !loading && (
            <Chip
              label={`${totalCount} pelanggan`}
              size="small"
              sx={{ bgcolor: 'brand.50', color: 'primary.main' }}
            />
          )
        }
        actions={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/customer-add')}
          >
            Tambah Pelanggan
          </Button>
        }
      />

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2.5 }}
          action={
            <Button size="small" color="inherit" onClick={fetchCustomers}>
              Cuba lagi
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {/* Search & Filter Bar */}
      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={users.length > 1 ? 8 : 12}>
              <TextField
                placeholder="Cari nama, lokasi atau nombor telefon..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            {users.length > 1 && (
              <Grid item xs={12} md={4}>
                <TextField
                  select
                  label="Ditambah oleh"
                  value={selectedUser}
                  onChange={(e) => setSelectedUser(e.target.value)}
                >
                  <MenuItem value="">Semua Pengguna</MenuItem>
                  {users.map((u) => (
                    <MenuItem key={u.userId} value={u.userId}>
                      {u.title}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
            )}
          </Grid>
        </CardContent>
      </Card>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : filteredGroups.length === 0 ? (
        <EmptyState
          icon={<CustomerIcon />}
          title="Tiada pelanggan dijumpai"
          description={
            searchTerm || selectedUser
              ? 'Cuba ubah kata kunci carian atau penapis.'
              : 'Mula tambah pelanggan pertama anda untuk menyimpan maklumat dan nota pertemuan.'
          }
          action={
            !searchTerm && !selectedUser ? (
              <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/customer-add')}>
                Tambah Pelanggan
              </Button>
            ) : undefined
          }
        />
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {filteredGroups.map((group, groupIndex) => (
            <Box key={group.userId ?? groupIndex}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  mb: 1.5,
                }}
              >
                <Typography variant="overline" color="text.secondary">
                  {group.title} ({group.customers?.length || 0})
                </Typography>
              </Box>

              <Grid container spacing={2}>
                {(group.customers || []).map((customer) => {
                  const canDelete = group?.userId === currentUserId
                  return (
                    <Grid item xs={12} sm={6} lg={4} key={customer.id}>
                      <Card
                        sx={{
                          height: '100%',
                          display: 'flex',
                          flexDirection: 'column',
                          transition: 'box-shadow 0.15s ease, border-color 0.15s ease',
                          '&:hover': { boxShadow: 3, borderColor: 'brand.200' },
                        }}
                      >
                        <CardContent
                          onClick={() => navigate(`/customer-profile/${customer.id}`)}
                          sx={{
                            flex: 1,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1.75,
                          }}
                        >
                          <Avatar
                            src={customer.avatarUrl}
                            sx={{
                              width: 52,
                              height: 52,
                              bgcolor: 'brand.50',
                              color: 'primary.main',
                              flexShrink: 0,
                              fontSize: '1.1rem',
                            }}
                          >
                            {customer.initial || (customer.name || 'C').charAt(0).toUpperCase()}
                          </Avatar>

                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography variant="subtitle1" noWrap sx={{ fontWeight: 700 }}>
                              {customer.name}
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.25 }}>
                              <LocationIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                              <Typography variant="body2" color="text.secondary" noWrap>
                                {customer.location || 'Tiada lokasi'}
                              </Typography>
                            </Box>
                          </Box>

                          <ArrowForwardIcon sx={{ fontSize: 18, color: 'text.disabled' }} />
                        </CardContent>

                        <Box
                          sx={{
                            px: 2,
                            py: 1,
                            borderTop: '1px solid',
                            borderColor: 'divider',
                            bgcolor: 'grey.25',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                          }}
                        >
                          <Button
                            size="small"
                            startIcon={<ArticleIcon fontSize="small" />}
                            onClick={() => navigate(`/customer-notes/${customer.id}`)}
                          >
                            Nota
                          </Button>
                          {canDelete && (
                            <Tooltip title="Padam pelanggan">
                              <IconButton
                                size="small"
                                color="error"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setDeleteTarget({ id: customer.id, name: customer.name })
                                }}
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                        </Box>
                      </Card>
                    </Grid>
                  )
                })}
              </Grid>
            </Box>
          ))}
        </Box>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Padam Pelanggan"
        description={`Adakah anda pasti mahu memadam ${deleteTarget?.name || 'pelanggan ini'}? Tindakan ini tidak boleh dibatalkan.`}
        confirmLabel="Padam"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onClose={() => setDeleteTarget(null)}
      />

      <Snackbar
        open={Boolean(snackMsg)}
        autoHideDuration={3000}
        onClose={() => setSnackMsg('')}
        message={snackMsg}
      />
    </Box>
  )
}

export default CustomerPageList
