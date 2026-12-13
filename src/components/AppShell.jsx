import { useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  AppBar,
  Avatar,
  BottomNavigation,
  BottomNavigationAction,
  Box,
  Button,
  Chip,
  Collapse,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Toolbar,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import {
  Menu as MenuIcon,
  Logout as LogoutIcon,
  ExpandLess,
  ExpandMore,
  Apps as AppsIcon,
  Home as HomeIcon,
  Search as SearchIcon,
  Add as AddIcon,
} from '@mui/icons-material'
import { CommandPaletteDialog, QuickAddDialog } from './QuickCommandDialog'
import { authAPI } from '../api/auth'
import { getStoredUser } from '../utils/api'
import {
  HOME_NAV,
  getAllowedModules,
  getModuleForPath,
} from '../config/navigation'

const DRAWER_WIDTH = 260

function AppShell() {
  const theme = useTheme()
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'))
  const navigate = useNavigate()
  const location = useLocation()

  const [mobileOpen, setMobileOpen] = useState(false)
  const [userMenuAnchor, setUserMenuAnchor] = useState(null)
  const [cmdOpen, setCmdOpen] = useState(false)
  const [quickAddOpen, setQuickAddOpen] = useState(false)
  const [openGroups, setOpenGroups] = useState({
    'jualan-sabun': true,
    'company-management-simple': true,
  })

  const user = getStoredUser() || {
    firstName: 'Pengguna',
    lastName: '',
    email: '',
    role: 'Member',
    allowed_menu: 'all',
  }

  const allowedModules = getAllowedModules(user)
  const activeModule = getModuleForPath(location.pathname)

  useEffect(() => {
    if (activeModule && activeModule.id !== 'home') {
      try {
        localStorage.setItem(
          'maqlubah_last_module',
          JSON.stringify({ id: activeModule.id, title: activeModule.title, route: location.pathname })
        )
      } catch {
        // ignore storage errors
      }
    }
  }, [activeModule, location.pathname])

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCmdOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const displayName =
    [user.firstName, user.lastName].filter(Boolean).join(' ').trim() ||
    user.name ||
    user.email ||
    'Pengguna'

  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'U'

  const isRouteActive = (mod) =>
    mod.matchPrefixes.some(
      (prefix) =>
        location.pathname === prefix ||
        location.pathname.startsWith(`${prefix}/`) ||
        location.pathname.startsWith(`${prefix}-`)
    )

  const handleNavigate = (to) => {
    navigate(to)
    setMobileOpen(false)
  }

  const handleLogout = () => {
    setUserMenuAnchor(null)
    setMobileOpen(false)
    authAPI.logout()
    navigate('/login', { replace: true })
  }

  const toggleGroup = (id) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  // Mobile bottom nav items: Utama + up to 3 top allowed modules + Menu trigger
  const quickBottomIds = ['jualan-sabun', 'customer', 'todo-list']
  const bottomModules = [
    ...allowedModules.filter((m) => quickBottomIds.includes(m.id)),
    ...allowedModules.filter((m) => !quickBottomIds.includes(m.id)),
  ].slice(0, 3)

  const bottomNavPaths = ['/home', ...bottomModules.map((m) => m.route)]
  const activeBottomIndex = (() => {
    if (location.pathname === '/home') return 0
    const idx = bottomModules.findIndex((m) => isRouteActive(m))
    return idx >= 0 ? idx + 1 : -1
  })()

  const drawerContent = (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.paper',
      }}
    >
      {/* Brand */}
      <Box
        onClick={() => handleNavigate('/home')}
        sx={{
          px: 2.5,
          height: 64,
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          cursor: 'pointer',
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: 2.5,
            background: 'linear-gradient(135deg, #0A3D2E 0%, #1D8A63 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontWeight: 800,
            fontSize: 16,
            flexShrink: 0,
            boxShadow: '0 2px 8px rgba(13, 92, 66, 0.25)',
          }}
        >
          M
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.15 }} noWrap>
            Maqlubah
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
            Sistem Pengurusan
          </Typography>
        </Box>
      </Box>

      {/* Navigation List */}
      <Box sx={{ flex: 1, overflowY: 'auto', px: 1.5, py: 2 }}>
        <List disablePadding sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          <ListItemButton
            selected={location.pathname === '/home'}
            onClick={() => handleNavigate('/home')}
            sx={{
              py: 1,
              px: 1.5,
              '&.Mui-selected': {
                bgcolor: 'brand.50',
                color: 'primary.main',
                '& .MuiListItemIcon-root': { color: 'primary.main' },
                '&:hover': { bgcolor: 'brand.100' },
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 36, color: 'text.secondary' }}>
              {HOME_NAV.icon}
            </ListItemIcon>
            <ListItemText
              primary={HOME_NAV.title}
              primaryTypographyProps={{ fontSize: '0.875rem', fontWeight: location.pathname === '/home' ? 700 : 500 }}
            />
          </ListItemButton>

          <Typography
            variant="overline"
            sx={{ px: 1.5, pt: 1.5, pb: 0.5, color: 'text.disabled', display: 'block' }}
          >
            Modul Aplikasi
          </Typography>

          {allowedModules.map((mod) => {
            const active = isRouteActive(mod)
            const hasSub = Array.isArray(mod.subRoutes) && mod.subRoutes.length > 0
            const expanded = !!openGroups[mod.id]

            return (
              <Box key={mod.id}>
                <ListItemButton
                  selected={active && !hasSub}
                  onClick={() => {
                    if (hasSub) {
                      toggleGroup(mod.id)
                      if (!active) handleNavigate(mod.route)
                    } else {
                      handleNavigate(mod.route)
                    }
                  }}
                  sx={{
                    py: 1,
                    px: 1.5,
                    bgcolor: active && hasSub ? 'brand.50' : undefined,
                    color: active ? 'primary.main' : 'text.primary',
                    '&.Mui-selected': {
                      bgcolor: 'brand.50',
                      color: 'primary.main',
                      '&:hover': { bgcolor: 'brand.100' },
                    },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 42 }}>
                    <Box
                      sx={{
                        width: 30,
                        height: 30,
                        borderRadius: 2,
                        bgcolor: mod.softBg,
                        color: mod.color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {mod.icon}
                    </Box>
                  </ListItemIcon>
                  <ListItemText
                    primary={mod.title}
                    primaryTypographyProps={{
                      fontSize: '0.875rem',
                      fontWeight: active ? 700 : 500,
                    }}
                  />
                  {hasSub && (expanded ? <ExpandLess fontSize="small" /> : <ExpandMore fontSize="small" />)}
                </ListItemButton>

                {hasSub && (
                  <Collapse in={expanded} timeout="auto" unmountOnExit>
                    <List disablePadding sx={{ pl: 3, pt: 0.25, pb: 0.5, display: 'flex', flexDirection: 'column', gap: 0.25 }}>
                      {mod.subRoutes.map((sub) => {
                        const subActive = location.pathname === sub.to
                        return (
                          <ListItemButton
                            key={sub.to}
                            selected={subActive}
                            onClick={() => handleNavigate(sub.to)}
                            sx={{
                              py: 0.75,
                              px: 1.5,
                              borderLeft: '2px solid',
                              borderColor: subActive ? 'primary.main' : 'grey.200',
                              borderRadius: '0 8px 8px 0',
                              '&.Mui-selected': {
                                bgcolor: 'brand.50',
                                color: 'primary.main',
                                '&:hover': { bgcolor: 'brand.100' },
                              },
                            }}
                          >
                            <ListItemText
                              primary={sub.label}
                              primaryTypographyProps={{
                                fontSize: '0.8125rem',
                                fontWeight: subActive ? 700 : 500,
                              }}
                            />
                          </ListItemButton>
                        )
                      })}
                    </List>
                  </Collapse>
                )}
              </Box>
            )
          })}
        </List>
      </Box>

      {/* User & Logout Footer */}
      <Box sx={{ p: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
        <Box
          sx={{
            p: 1.25,
            borderRadius: 2.5,
            bgcolor: 'grey.50',
            display: 'flex',
            alignItems: 'center',
            gap: 1.25,
          }}
        >
          <Avatar
            src={user.avatarUrl}
            sx={{
              width: 36,
              height: 36,
              bgcolor: 'primary.main',
              color: '#fff',
              fontSize: '0.8125rem',
            }}
          >
            {initials}
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="subtitle2" noWrap sx={{ lineHeight: 1.2 }}>
              {displayName}
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
              {user.role || 'Ahli'}
            </Typography>
          </Box>
          <Tooltip title="Log Keluar">
            <IconButton size="small" onClick={handleLogout} color="error" aria-label="Log Keluar">
              <LogoutIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
    </Box>
  )

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Sidebar Drawer */}
      {isDesktop ? (
        <Drawer
          variant="permanent"
          sx={{
            width: DRAWER_WIDTH,
            flexShrink: 0,
            '& .MuiDrawer-paper': {
              width: DRAWER_WIDTH,
              boxSizing: 'border-box',
              borderRight: '1px solid',
              borderColor: 'divider',
            },
          }}
        >
          {drawerContent}
        </Drawer>
      ) : (
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            '& .MuiDrawer-paper': {
              width: DRAWER_WIDTH,
              boxSizing: 'border-box',
            },
          }}
        >
          {drawerContent}
        </Drawer>
      )}

      {/* Main Column */}
      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          pb: isDesktop ? 0 : '72px',
        }}
      >
        {/* Top AppBar */}
        <AppBar position="sticky" sx={{ zIndex: theme.zIndex.appBar }}>
          <Toolbar sx={{ minHeight: { xs: 56, md: 64 }, px: { xs: 2, md: 3 }, justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
              {!isDesktop && (
                <IconButton
                  edge="start"
                  onClick={() => setMobileOpen(true)}
                  aria-label="Buka menu"
                >
                  <MenuIcon />
                </IconButton>
              )}
              <Box
                onClick={() => navigate('/home')}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.75,
                  cursor: 'pointer',
                  color: 'text.secondary',
                  '&:hover': { color: 'primary.main' },
                }}
              >
                <HomeIcon sx={{ fontSize: 18 }} />
              </Box>
              <Typography color="text.disabled" variant="body2">
                /
              </Typography>
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }} noWrap>
                {activeModule.title}
              </Typography>
              {activeModule.tag && (
                <Chip
                  label={activeModule.tag}
                  size="small"
                  sx={{
                    display: { xs: 'none', sm: 'inline-flex' },
                    bgcolor: activeModule.softBg,
                    color: activeModule.color,
                    fontSize: '0.7rem',
                    height: 22,
                  }}
                />
              )}
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {isDesktop ? (
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<SearchIcon fontSize="small" />}
                  onClick={() => setCmdOpen(true)}
                  sx={{
                    color: 'text.secondary',
                    borderColor: 'grey.200',
                    bgcolor: 'background.paper',
                    px: 1.5,
                    gap: 1,
                  }}
                >
                  <span>Cari...</span>
                  <Box
                    component="kbd"
                    sx={{
                      px: 0.75,
                      py: 0.15,
                      fontSize: '0.68rem',
                      fontFamily: 'monospace',
                      borderRadius: 1,
                      bgcolor: 'grey.100',
                      color: 'text.secondary',
                    }}
                  >
                    ⌘K
                  </Box>
                </Button>
              ) : (
                <IconButton size="small" onClick={() => setCmdOpen(true)} aria-label="Cari cepat">
                  <SearchIcon fontSize="small" />
                </IconButton>
              )}

              <Button
                size="small"
                variant="contained"
                startIcon={<AddIcon fontSize="small" />}
                onClick={() => setQuickAddOpen(true)}
                sx={{ px: { xs: 1.25, sm: 1.75 } }}
              >
                {isDesktop ? 'Tambah Cepat' : 'Tambah'}
              </Button>

              <Chip
                avatar={
                  <Avatar
                    src={user.avatarUrl}
                    sx={{ bgcolor: 'primary.main', color: '#fff !important' }}
                  >
                    {initials}
                  </Avatar>
                }
                label={isDesktop ? displayName : initials}
                variant="outlined"
                onClick={(e) => setUserMenuAnchor(e.currentTarget)}
                sx={{
                  cursor: 'pointer',
                  borderColor: 'grey.200',
                  bgcolor: 'background.paper',
                  fontWeight: 600,
                }}
              />
              <Menu
                anchorEl={userMenuAnchor}
                open={Boolean(userMenuAnchor)}
                onClose={() => setUserMenuAnchor(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                PaperProps={{ sx: { minWidth: 220, mt: 1, borderRadius: 3, border: '1px solid', borderColor: 'grey.200' } }}
              >
                <Box sx={{ px: 2, py: 1.5 }}>
                  <Typography variant="subtitle2" noWrap>{displayName}</Typography>
                  {user.email && (
                    <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
                      {user.email}
                    </Typography>
                  )}
                </Box>
                <Divider />
                <MenuItem onClick={() => { setUserMenuAnchor(null); navigate('/home') }}>
                  <ListItemIcon><HomeIcon fontSize="small" /></ListItemIcon>
                  Utama
                </MenuItem>
                <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
                  <ListItemIcon><LogoutIcon fontSize="small" color="error" /></ListItemIcon>
                  Log Keluar
                </MenuItem>
              </Menu>
            </Box>
          </Toolbar>
        </AppBar>

        {/* Page Content */}
        <Box
          component="main"
          sx={{
            flex: 1,
            width: '100%',
            maxWidth: 1200,
            mx: 'auto',
            px: { xs: 2, sm: 3, md: 4 },
            py: { xs: 2.5, md: 3.5 },
          }}
        >
          <Outlet />
        </Box>
      </Box>

      {/* Mobile Bottom Navigation */}
      {!isDesktop && (
        <BottomNavigation
          value={activeBottomIndex}
          onChange={(_, newValue) => {
            if (newValue === bottomNavPaths.length) {
              setMobileOpen(true)
            } else if (bottomNavPaths[newValue]) {
              navigate(bottomNavPaths[newValue])
            }
          }}
          showLabels
          sx={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            height: 64,
            borderTop: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
            zIndex: theme.zIndex.appBar,
          }}
        >
          <BottomNavigationAction label="Utama" icon={<HomeIcon fontSize="small" />} />
          {bottomModules.map((mod) => (
            <BottomNavigationAction
              key={mod.id}
              label={mod.shortTitle}
              icon={mod.icon}
            />
          ))}
          <BottomNavigationAction label="Menu" icon={<AppsIcon fontSize="small" />} />
        </BottomNavigation>
      )}

      <CommandPaletteDialog
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        allowedModules={allowedModules}
      />

      <QuickAddDialog
        open={quickAddOpen}
        onClose={() => setQuickAddOpen(false)}
        allowedModules={allowedModules}
        onTaskCreated={(task) => {
          window.dispatchEvent(new CustomEvent('maqlubah:task-created', { detail: task }))
        }}
      />
    </Box>
  )
}

export default AppShell
