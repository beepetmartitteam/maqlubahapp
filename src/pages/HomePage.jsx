import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Avatar,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Checkbox,
  Chip,
  Grid,
  LinearProgress,
  Paper,
  Skeleton,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'
import {
  ArrowForward as ArrowForwardIcon,
  Add as AddIcon,
  History as HistoryIcon,
} from '@mui/icons-material'
import { getStoredUser } from '../utils/api'
import { getAllowedModules } from '../config/navigation'
import { todoListAPI } from '../api/todo-list'
import { TodoDuotoneIcon } from '../components/DuotoneIcons'
import { moduleColors } from '../theme'

function HomePage() {
  const navigate = useNavigate()
  const user = getStoredUser() || {
    firstName: 'Pengguna',
    lastName: '',
    email: '',
    role: 'Member',
    allowed_menu: 'all',
  }

  const allowedModules = getAllowedModules(user)
  const hasTodoAccess = allowedModules.some((m) => m.id === 'todo-list')

  const [tasks, setTasks] = useState([])
  const [tasksLoading, setTasksLoading] = useState(hasTodoAccess)
  const [taskFilter, setTaskFilter] = useState('all')

  const lastModule = useMemo(() => {
    try {
      const raw = localStorage.getItem('maqlubah_last_module')
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  }, [])

  useEffect(() => {
    if (!hasTodoAccess) return undefined
    let active = true
    const token = localStorage.getItem('token')
    if (!token) return undefined

    const loadTasks = async () => {
      try {
        const res = await todoListAPI.getTodoItems(token)
        if (active && Array.isArray(res?.data)) {
          setTasks(res.data)
        }
      } catch {
        // Keep dashboard resilient if todo endpoint is unavailable
      } finally {
        if (active) setTasksLoading(false)
      }
    }

    loadTasks()

    const onTaskCreated = (e) => {
      if (e.detail) {
        setTasks((prev) => [e.detail, ...prev])
      } else {
        loadTasks()
      }
    }
    window.addEventListener('maqlubah:task-created', onTaskCreated)
    return () => {
      active = false
      window.removeEventListener('maqlubah:task-created', onTaskCreated)
    }
  }, [hasTodoAccess])

  const displayName =
    [user.firstName, user.lastName].filter(Boolean).join(' ').trim() ||
    user.name ||
    'Pengguna'

  const quickActions = [
    { id: 'jualan-sabun', label: 'Rekod Jualan', route: '/jualan-sabun' },
    { id: 'customer', label: 'Tambah Pelanggan', route: '/customer-add' },
    { id: 'todo-list', label: 'Urus Tugas', route: '/todo-list' },
  ].filter((q) => allowedModules.some((m) => m.id === q.id))

  const totalTasks = tasks.length
  const completedTasks = tasks.filter((t) => t.completed).length
  const highPriorityOpen = tasks.filter((t) => !t.completed && t.priority === 'high').length
  const openTasksCount = totalTasks - completedTasks
  const completionPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

  const visibleTasks = useMemo(() => {
    const filtered = tasks.filter((t) => {
      if (taskFilter === 'high') return !t.completed && t.priority === 'high'
      if (taskFilter === 'open') return !t.completed
      return true
    })
    return filtered.slice(0, 5)
  }, [tasks, taskFilter])

  const handleToggleTask = async (task) => {
    const token = localStorage.getItem('token')
    if (!token) return
    const nextCompleted = !task.completed
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, completed: nextCompleted } : t))
    )
    try {
      await todoListAPI.updateTodoItem(task.id, { completed: nextCompleted }, token)
    } catch {
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? { ...t, completed: task.completed } : t))
      )
    }
  }

  return (
    <Box>
      {/* Hero Banner */}
      <Paper
        sx={{
          p: { xs: 2.5, md: 3.5 },
          mb: 3,
          borderRadius: 4,
          background: 'linear-gradient(135deg, #0A3D2E 0%, #0D5C42 60%, #1D8A63 100%)',
          color: '#fff',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            top: -50,
            right: -30,
            width: 200,
            height: 200,
            borderRadius: '50%',
            bgcolor: 'rgba(255,255,255,0.06)',
            pointerEvents: 'none',
          }}
        />
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: { xs: 'flex-start', md: 'center' },
            flexDirection: { xs: 'column', md: 'row' },
            gap: 2.5,
            position: 'relative',
          }}
        >
          <Box>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, mb: 1 }}>
              <Chip
                label={user.role || 'Ahli'}
                size="small"
                sx={{
                  bgcolor: 'rgba(255,255,255,0.16)',
                  color: '#fff',
                  fontWeight: 600,
                }}
              />
              {lastModule?.route && (
                <Chip
                  icon={<HistoryIcon sx={{ color: '#fff !important', fontSize: 15 }} />}
                  label={`Lanjut: ${lastModule.title}`}
                  size="small"
                  clickable
                  onClick={() => navigate(lastModule.route)}
                  sx={{
                    bgcolor: 'rgba(255,255,255,0.12)',
                    color: '#fff',
                    '&:hover': { bgcolor: 'rgba(255,255,255,0.22)' },
                  }}
                />
              )}
            </Box>
            <Typography variant="h2" sx={{ color: '#fff', fontSize: { xs: '1.35rem', md: '1.7rem' } }}>
              Selamat datang, {displayName}
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.82)', mt: 0.5 }}>
              {hasTodoAccess && !tasksLoading
                ? `${openTasksCount} tugas terbuka (${highPriorityOpen} keutamaan tinggi) • ${allowedModules.length} modul aktif.`
                : 'Pilih tindakan pantas di sebelah atau buka modul di bawah.'}
            </Typography>
          </Box>

          {quickActions.length > 0 && (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {quickActions.map((qa, idx) => (
                <Button
                  key={qa.id}
                  size="small"
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => navigate(qa.route)}
                  sx={
                    idx === 0
                      ? {
                          bgcolor: '#fff',
                          color: 'brand.900',
                          '&:hover': { bgcolor: 'brand.50' },
                        }
                      : {
                          bgcolor: 'rgba(255,255,255,0.16)',
                          color: '#fff',
                          border: '1px solid rgba(255,255,255,0.25)',
                          '&:hover': { bgcolor: 'rgba(255,255,255,0.26)' },
                        }
                  }
                >
                  {qa.label}
                </Button>
              ))}
            </Box>
          )}
        </Box>
      </Paper>

      {/* Bento Top Row: Tasks Overview + Quick Stats */}
      {hasTodoAccess && (
        <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
          <Grid item xs={12} lg={8}>
            <Card sx={{ height: '100%' }}>
              <CardContent sx={{ p: 2.5 }}>
                <Box
                  sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1.5,
                    mb: 2,
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                    <Avatar
                      sx={{
                        width: 36,
                        height: 36,
                        borderRadius: 2.5,
                        bgcolor: moduleColors.todo.soft,
                        color: moduleColors.todo.main,
                      }}
                    >
                      <TodoDuotoneIcon size={18} />
                    </Avatar>
                    <Box>
                      <Typography variant="h6" sx={{ lineHeight: 1.2 }}>
                        Tugas Hari Ini
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Centang untuk kemaskini status serta-merta
                      </Typography>
                    </Box>
                  </Box>

                  <ToggleButtonGroup
                    size="small"
                    exclusive
                    value={taskFilter}
                    onChange={(_, val) => val && setTaskFilter(val)}
                  >
                    <ToggleButton value="all">Semua</ToggleButton>
                    <ToggleButton value="high">Penting</ToggleButton>
                    <ToggleButton value="open">Belum</ToggleButton>
                  </ToggleButtonGroup>
                </Box>

                {tasksLoading ? (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Skeleton variant="rounded" height={44} />
                    <Skeleton variant="rounded" height={44} />
                    <Skeleton variant="rounded" height={44} />
                  </Box>
                ) : visibleTasks.length === 0 ? (
                  <Box sx={{ py: 3, textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary">
                      Tiada tugas dalam tapisan ini.
                    </Typography>
                  </Box>
                ) : (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    {visibleTasks.map((task) => (
                      <Box
                        key={task.id}
                        onClick={() => handleToggleTask(task)}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 1.5,
                          px: 1.5,
                          py: 1,
                          borderRadius: 2.5,
                          border: '1px solid',
                          borderColor: 'divider',
                          bgcolor: 'grey.25',
                          cursor: 'pointer',
                          transition: 'border-color 0.15s ease',
                          '&:hover': { borderColor: 'brand.300' },
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                          <Checkbox
                            size="small"
                            checked={Boolean(task.completed)}
                            onChange={() => {}}
                            sx={{ p: 0.5 }}
                          />
                          <Typography
                            variant="body2"
                            noWrap
                            sx={{
                              fontWeight: task.completed ? 400 : 500,
                              textDecoration: task.completed ? 'line-through' : 'none',
                              color: task.completed ? 'text.secondary' : 'text.primary',
                            }}
                          >
                            {task.text}
                          </Typography>
                        </Box>
                        <Chip
                          size="small"
                          label={
                            task.completed
                              ? 'Selesai'
                              : task.priority === 'high'
                              ? 'Penting'
                              : task.priority === 'low'
                              ? 'Rendah'
                              : 'Biasa'
                          }
                          color={
                            task.completed
                              ? 'success'
                              : task.priority === 'high'
                              ? 'error'
                              : 'warning'
                          }
                          variant={task.completed ? 'filled' : 'outlined'}
                          sx={{ flexShrink: 0 }}
                        />
                      </Box>
                    ))}
                  </Box>
                )}

                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1.5 }}>
                  <Button
                    size="small"
                    endIcon={<ArrowForwardIcon fontSize="small" />}
                    onClick={() => navigate('/todo-list')}
                  >
                    Lihat semua tugas
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} lg={4}>
            <Card sx={{ height: '100%' }}>
              <CardContent sx={{ p: 2.5, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%' }}>
                <Box>
                  <Typography variant="overline" color="text.secondary">
                    Progres Tugasan
                  </Typography>
                  <Typography variant="h2" sx={{ mt: 0.5 }}>
                    {completionPct}%
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {completedTasks} daripada {totalTasks} tugasan selesai
                  </Typography>
                  <LinearProgress variant="determinate" value={completionPct} sx={{ mb: 2.5 }} />
                </Box>

                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.25 }}>
                  <Box sx={{ p: 1.5, borderRadius: 2.5, bgcolor: 'grey.25', border: '1px solid', borderColor: 'divider' }}>
                    <Typography variant="caption" color="text.secondary">
                      Keutamaan Tinggi
                    </Typography>
                    <Typography variant="h4" color="error.main">
                      {highPriorityOpen}
                    </Typography>
                  </Box>
                  <Box sx={{ p: 1.5, borderRadius: 2.5, bgcolor: 'grey.25', border: '1px solid', borderColor: 'divider' }}>
                    <Typography variant="caption" color="text.secondary">
                      Modul Aktif
                    </Typography>
                    <Typography variant="h4" color="primary.main">
                      {allowedModules.length}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Section Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="overline" color="text.secondary">
          Semua Modul ({allowedModules.length})
        </Typography>
      </Box>

      {/* Module Cards Grid */}
      <Grid container spacing={2.5}>
        {allowedModules.map((item) => (
          <Grid item xs={12} sm={6} lg={4} key={item.id}>
            <Card
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                transition: 'transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease',
                '&:hover': {
                  transform: 'translateY(-3px)',
                  boxShadow: 3,
                  borderColor: 'brand.200',
                },
              }}
            >
              <CardActionArea
                onClick={() => navigate(item.route)}
                sx={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'stretch',
                  justifyContent: 'flex-start',
                }}
              >
                <CardContent sx={{ flex: 1, p: 2.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
                    <Avatar
                      sx={{
                        width: 52,
                        height: 52,
                        borderRadius: 3,
                        bgcolor: item.softBg,
                        color: item.color,
                      }}
                    >
                      {item.largeIcon}
                    </Avatar>
                    <Chip
                      label={item.tag}
                      size="small"
                      sx={{
                        bgcolor: item.softBg,
                        color: item.color,
                        fontSize: '0.7rem',
                      }}
                    />
                  </Box>

                  <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.75 }}>
                    {item.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {item.description}
                  </Typography>

                  <Box sx={{ display: 'flex', alignItems: 'center', color: item.color, gap: 0.5 }}>
                    <Typography variant="caption" sx={{ fontWeight: 700, color: item.color }}>
                      Buka modul
                    </Typography>
                    <ArrowForwardIcon sx={{ fontSize: 15 }} />
                  </Box>
                </CardContent>
              </CardActionArea>

              {Array.isArray(item.subRoutes) && item.subRoutes.length > 0 && (
                <Box
                  sx={{
                    px: 2.5,
                    py: 1.5,
                    borderTop: '1px solid',
                    borderColor: 'divider',
                    bgcolor: 'grey.25',
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 0.75,
                  }}
                >
                  {item.subRoutes.map((sub) => (
                    <Chip
                      key={sub.to}
                      label={sub.label}
                      size="small"
                      variant="outlined"
                      clickable
                      onClick={(e) => {
                        e.stopPropagation()
                        navigate(sub.to)
                      }}
                      sx={{
                        fontSize: '0.72rem',
                        borderColor: 'grey.200',
                        bgcolor: 'background.paper',
                        '&:hover': {
                          borderColor: item.color,
                          color: item.color,
                        },
                      }}
                    />
                  ))}
                </Box>
              )}
            </Card>
          </Grid>
        ))}
      </Grid>

      <Box sx={{ textAlign: 'center', mt: 5, pt: 2.5, borderTop: '1px solid', borderColor: 'divider' }}>
        <Typography variant="caption" color="text.disabled">
          © 2026 Sistem Pengurusan Maqlubah
        </Typography>
      </Box>
    </Box>
  )
}

export default HomePage
