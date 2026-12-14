import { useNavigate, useLocation } from 'react-router-dom'
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  Tab,
  Tabs,
  Typography,
} from '@mui/material'
import { ArrowBack as ArrowBackIcon } from '@mui/icons-material'

/**
 * Header seragam untuk setiap halaman modul.
 */
export function PageHeader({
  title,
  subtitle,
  backTo,
  onBack,
  actions,
  badge,
  tabs,
}) {
  const navigate = useNavigate()

  const handleBack = () => {
    if (onBack) return onBack()
    if (backTo) return navigate(backTo)
    navigate(-1)
  }

  return (
    <Box sx={{ mb: 3 }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: { xs: 'flex-start', sm: 'center' },
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
          {(backTo || onBack) && (
            <IconButton
              onClick={handleBack}
              size="small"
              aria-label="Kembali"
              sx={{
                bgcolor: 'background.paper',
                border: '1px solid',
                borderColor: 'grey.200',
                '&:hover': { bgcolor: 'grey.50' },
              }}
            >
              <ArrowBackIcon fontSize="small" />
            </IconButton>
          )}
          <Box sx={{ minWidth: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              <Typography variant="h2" sx={{ fontSize: { xs: '1.25rem', md: '1.5rem' } }}>
                {title}
              </Typography>
              {badge}
            </Box>
            {subtitle && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                {subtitle}
              </Typography>
            )}
          </Box>
        </Box>

        {actions && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            {actions}
          </Box>
        )}
      </Box>

      {tabs && <Box sx={{ mt: 2 }}>{tabs}</Box>}
    </Box>
  )
}

/**
 * Tab navigasi internal modul (cth: Jualan Sabun / Syarikat).
 */
export function ModuleTabs({ items }) {
  const navigate = useNavigate()
  const location = useLocation()

  const activeIndex = items.findIndex((item) =>
    item.exact
      ? location.pathname === item.to
      : location.pathname === item.to || location.pathname.startsWith(`${item.to}/`)
  )

  return (
    <Box
      sx={{
        borderBottom: '1px solid',
        borderColor: 'grey.200',
        bgcolor: 'transparent',
        overflowX: 'auto',
      }}
    >
      <Tabs
        value={activeIndex === -1 ? false : activeIndex}
        onChange={(_, idx) => {
          if (items[idx]) navigate(items[idx].to)
        }}
        sx={{
          minHeight: 42,
          '& .MuiTabs-flexContainer': {
            flexWrap: 'nowrap',
          },
          '& .MuiTab-root': {
            minHeight: 42,
            px: 2,
            fontSize: '0.875rem',
            whiteSpace: 'nowrap',
            color: 'text.secondary',
            '&.Mui-selected': {
              color: 'primary.main',
              fontWeight: 700,
            },
          },
        }}
      >
        {items.map((item) => (
          <Tab
            key={item.to}
            icon={item.icon}
            iconPosition="start"
            label={item.label}
            sx={{ gap: 0.75 }}
          />
        ))}
      </Tabs>
    </Box>
  )
}

/**
 * Kad metrik / KPI seragam.
 */
export function StatCard({
  label,
  value,
  sub,
  icon,
  color = 'primary.main',
  softBg = 'brand.50',
  onClick,
}) {
  return (
    <Card
      onClick={onClick}
      sx={{
        height: '100%',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease',
        '&:hover': onClick
          ? {
              transform: 'translateY(-2px)',
              boxShadow: 3,
              borderColor: 'brand.200',
            }
          : {},
      }}
    >
      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.25 }}>
          <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>
            {label}
          </Typography>
          {icon && (
            <Avatar
              sx={{
                width: 34,
                height: 34,
                bgcolor: softBg,
                color,
                borderRadius: 2,
              }}
            >
              {icon}
            </Avatar>
          )}
        </Box>
        <Typography variant="h3" sx={{ fontWeight: 700, color: 'text.primary', lineHeight: 1.2 }}>
          {value}
        </Typography>
        {sub && (
          <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
            {sub}
          </Typography>
        )}
      </CardContent>
    </Card>
  )
}

/**
 * Paparan kosong seragam apabila tiada data / hasil carian.
 */
export function EmptyState({ icon, title, description, action }) {
  return (
    <Card sx={{ borderStyle: 'dashed', borderColor: 'grey.200', bgcolor: 'background.paper' }}>
      <CardContent sx={{ py: 6, px: 3, textAlign: 'center' }}>
        {icon && (
          <Avatar
            sx={{
              width: 56,
              height: 56,
              mx: 'auto',
              mb: 2,
              bgcolor: 'brand.50',
              color: 'primary.main',
            }}
          >
            {icon}
          </Avatar>
        )}
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
          {title}
        </Typography>
        {description && (
          <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 380, mx: 'auto', mb: action ? 2.5 : 0 }}>
            {description}
          </Typography>
        )}
        {action}
      </CardContent>
    </Card>
  )
}

/**
 * Dialog pengesahan tindakan (ganti window.confirm).
 */
export function ConfirmDialog({
  open,
  title = 'Sahkan Tindakan',
  description,
  confirmLabel = 'Padam',
  cancelLabel = 'Batal',
  confirmColor = 'error',
  loading = false,
  onConfirm,
  onClose,
}) {
  return (
    <Dialog open={open} onClose={loading ? undefined : onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <DialogContentText variant="body2">{description}</DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={loading} variant="outlined">
          {cancelLabel}
        </Button>
        <Button onClick={onConfirm} disabled={loading} variant="contained" color={confirmColor}>
          {loading ? 'Memproses…' : confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
