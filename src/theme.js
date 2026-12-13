import { createTheme, alpha } from '@mui/material/styles'

/**
 * Maqlubah design system
 * Satu sumber kebenaran untuk warna, tipografi, radius, dan gaya komponen.
 * Semua halaman WAJIB memakai token ini (via `sx` / `theme.palette`) —
 * jangan mendefinisikan palet warna lokal di halaman.
 */

export const brand = {
  50: '#ECF7F2',
  100: '#D2EDE1',
  200: '#A6DBC4',
  300: '#6FC3A0',
  400: '#3DA77D',
  500: '#1D8A63',
  600: '#0F6E4F',
  700: '#0D5C42',
  800: '#0A4A36',
  900: '#0A3D2E',
}

export const neutral = {
  0: '#FFFFFF',
  25: '#FAFBFB',
  50: '#F4F6F5',
  100: '#EBEFED',
  200: '#DCE3E0',
  300: '#C3CDC9',
  400: '#98A6A1',
  500: '#6E7D78',
  600: '#52605B',
  700: '#3B4743',
  800: '#232D2A',
  900: '#111816',
}

/** Warna aksen per modul — dipakai di menu, ikon, dan kartu statistik */
export const moduleColors = {
  jualan: { main: '#0F6E4F', soft: '#E6F4EE' },
  customer: { main: '#1A6DB5', soft: '#E8F1FA' },
  company: { main: '#2C6E49', soft: '#EAF3EE' },
  members: { main: '#3D5AFE', soft: '#ECEFFF' },
  todo: { main: '#D9730D', soft: '#FDF1E5' },
  projects: { main: '#7C4DDB', soft: '#F2EDFC' },
  downline: { main: '#9C3D88', soft: '#F7ECF5' },
}

const fontFamily =
  '"Inter", "DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: brand[700],
      light: brand[500],
      dark: brand[900],
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: neutral[600],
      light: neutral[400],
      dark: neutral[800],
      contrastText: '#FFFFFF',
    },
    success: { main: '#16A34A', light: '#DCFCE7', dark: '#15803D' },
    warning: { main: '#D97706', light: '#FEF3C7', dark: '#B45309' },
    error: { main: '#DC2626', light: '#FEE2E2', dark: '#B91C1C' },
    info: { main: '#2563EB', light: '#DBEAFE', dark: '#1D4ED8' },
    background: {
      default: neutral[50],
      paper: neutral[0],
    },
    text: {
      primary: neutral[900],
      secondary: neutral[500],
      disabled: neutral[400],
    },
    divider: neutral[100],
    grey: neutral,
    brand,
  },
  typography: {
    fontFamily,
    h1: { fontSize: '1.75rem', fontWeight: 700, lineHeight: 1.2, letterSpacing: '-0.02em' },
    h2: { fontSize: '1.5rem', fontWeight: 700, lineHeight: 1.25, letterSpacing: '-0.02em' },
    h3: { fontSize: '1.25rem', fontWeight: 700, lineHeight: 1.3, letterSpacing: '-0.01em' },
    h4: { fontSize: '1.125rem', fontWeight: 600, lineHeight: 1.35 },
    h5: { fontSize: '1rem', fontWeight: 600, lineHeight: 1.4 },
    h6: { fontSize: '0.9375rem', fontWeight: 600, lineHeight: 1.4 },
    subtitle1: { fontSize: '0.9375rem', fontWeight: 600 },
    subtitle2: { fontSize: '0.8125rem', fontWeight: 600 },
    body1: { fontSize: '0.9375rem', lineHeight: 1.5 },
    body2: { fontSize: '0.8125rem', lineHeight: 1.5 },
    caption: { fontSize: '0.75rem', lineHeight: 1.4, color: neutral[500] },
    overline: { fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.08em', lineHeight: 1.6 },
    button: { fontWeight: 600, textTransform: 'none', letterSpacing: 0 },
  },
  shape: { borderRadius: 10 },
  spacing: 8,
  shadows: [
    'none',
    '0 1px 2px rgba(16,24,20,0.04)',
    '0 1px 3px rgba(16,24,20,0.06), 0 1px 2px rgba(16,24,20,0.04)',
    '0 4px 8px -2px rgba(16,24,20,0.08), 0 2px 4px -2px rgba(16,24,20,0.04)',
    '0 12px 16px -4px rgba(16,24,20,0.08), 0 4px 6px -2px rgba(16,24,20,0.03)',
    ...Array(20).fill('0 20px 24px -4px rgba(16,24,20,0.10), 0 8px 8px -4px rgba(16,24,20,0.04)'),
  ],
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: neutral[50],
          WebkitTapHighlightColor: 'transparent',
        },
        '::selection': { backgroundColor: brand[100] },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 10, padding: '8px 16px', minHeight: 40 },
        sizeSmall: { minHeight: 32, padding: '4px 12px', fontSize: '0.8125rem' },
        sizeLarge: { minHeight: 48, padding: '10px 22px', fontSize: '0.9375rem' },
        outlined: { borderColor: neutral[200], '&:hover': { borderColor: neutral[300], backgroundColor: neutral[25] } },
        outlinedPrimary: { borderColor: alpha(brand[700], 0.3) },
      },
    },
    MuiIconButton: {
      styleOverrides: { root: { borderRadius: 10 } },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: { backgroundImage: 'none' },
        outlined: { borderColor: neutral[100] },
      },
    },
    MuiCard: {
      defaultProps: { variant: 'outlined' },
      styleOverrides: {
        root: { borderRadius: 14, borderColor: neutral[100], boxShadow: '0 1px 2px rgba(16,24,20,0.04)' },
      },
    },
    MuiCardContent: {
      styleOverrides: { root: { padding: 20, '&:last-child': { paddingBottom: 20 } } },
    },
    MuiCardHeader: {
      styleOverrides: {
        root: { padding: '16px 20px' },
        title: { fontSize: '1rem', fontWeight: 600 },
        subheader: { fontSize: '0.8125rem' },
      },
    },
    MuiAppBar: {
      defaultProps: { elevation: 0, color: 'inherit' },
      styleOverrides: {
        root: {
          backgroundColor: alpha('#FFFFFF', 0.9),
          backdropFilter: 'saturate(180%) blur(12px)',
          borderBottom: `1px solid ${neutral[100]}`,
        },
      },
    },
    MuiTextField: {
      defaultProps: { size: 'small', fullWidth: true },
    },
    MuiFormControl: {
      defaultProps: { size: 'small' },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          backgroundColor: '#FFFFFF',
          '& .MuiOutlinedInput-notchedOutline': { borderColor: neutral[200] },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: neutral[300] },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderWidth: 1.5 },
        },
        input: { paddingTop: 10, paddingBottom: 10 },
      },
    },
    MuiInputLabel: {
      styleOverrides: { root: { fontSize: '0.875rem' } },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 8, fontWeight: 600 },
        sizeSmall: { height: 24, fontSize: '0.75rem' },
      },
    },
    MuiDialog: {
      styleOverrides: { paper: { borderRadius: 16 } },
    },
    MuiDialogTitle: {
      styleOverrides: { root: { fontSize: '1.125rem', fontWeight: 700, padding: '20px 24px 8px' } },
    },
    MuiDialogActions: {
      styleOverrides: { root: { padding: '12px 24px 20px', gap: 8 } },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderColor: neutral[100], padding: '12px 16px' },
        head: {
          fontSize: '0.75rem',
          fontWeight: 600,
          color: neutral[500],
          textTransform: 'uppercase',
          letterSpacing: '0.04em',
          backgroundColor: neutral[25],
        },
      },
    },
    MuiTableRow: {
      styleOverrides: { root: { '&.MuiTableRow-hover:hover': { backgroundColor: neutral[25] } } },
    },
    MuiListItemButton: {
      styleOverrides: { root: { borderRadius: 10 } },
    },
    MuiAvatar: {
      styleOverrides: { root: { fontWeight: 600, fontSize: '0.875rem' } },
    },
    MuiTab: {
      styleOverrides: { root: { textTransform: 'none', fontWeight: 600, minHeight: 44 } },
    },
    MuiTabs: {
      styleOverrides: { root: { minHeight: 44 }, indicator: { height: 3, borderRadius: 3 } },
    },
    MuiTooltip: {
      styleOverrides: { tooltip: { backgroundColor: neutral[800], fontSize: '0.75rem', borderRadius: 8 } },
    },
    MuiLinearProgress: {
      styleOverrides: { root: { borderRadius: 99, height: 6, backgroundColor: neutral[100] } },
    },
    MuiAlert: {
      styleOverrides: { root: { borderRadius: 12 } },
    },
    MuiBottomNavigationAction: {
      styleOverrides: {
        root: { minWidth: 0, paddingTop: 6, '&.Mui-selected': { color: brand[700] } },
        label: { fontSize: '0.6875rem', fontWeight: 600, '&.Mui-selected': { fontSize: '0.6875rem' } },
      },
    },
  },
})

export default theme
