import {
  EditNote as InputIcon,
  ReceiptLong as ListIcon,
  Assessment as ReportIcon,
  Dashboard as DashboardIcon,
  Apartment as ApartmentIcon,
  Badge as StaffIcon,
  Assignment as PlanIcon,
} from '@mui/icons-material'
import {
  HomeDuotoneIcon,
  JualanDuotoneIcon,
  CustomerDuotoneIcon,
  CompanyDuotoneIcon,
  MembersDuotoneIcon,
  TodoDuotoneIcon,
  ProjectDuotoneIcon,
  UserDuotoneIcon,
} from '../components/DuotoneIcons'
import { moduleColors } from '../theme'

/**
 * Konfigurasi navigasi terpusat untuk Sidebar, Mobile Drawer, HomePage, dan Tab Modul.
 */
export const NAV_MODULES = [
  {
    id: 'jualan-sabun',
    title: 'Jualan Sabun',
    shortTitle: 'Jualan',
    description: 'Rekod mingguan, senarai transaksi & laporan WhatsApp',
    tag: 'Jualan',
    route: '/jualan-sabun',
    matchPrefixes: ['/jualan-sabun'],
    icon: <JualanDuotoneIcon size={18} />,
    largeIcon: <JualanDuotoneIcon size={26} />,
    color: moduleColors.jualan.main,
    softBg: moduleColors.jualan.soft,
    subRoutes: [
      { label: 'Input Rekod', to: '/jualan-sabun', exact: true, icon: <InputIcon fontSize="small" /> },
      { label: 'Senarai Rekod', to: '/jualan-sabun-list', exact: true, icon: <ListIcon fontSize="small" /> },
      { label: 'Laporan', to: '/jualan-sabun-report', exact: true, icon: <ReportIcon fontSize="small" /> },
    ],
  },
  {
    id: 'customer',
    title: 'Customer',
    shortTitle: 'Customer',
    description: 'Pantau dan urus profil pelanggan serta nota pertemuan',
    tag: 'CRM',
    route: '/customer',
    matchPrefixes: ['/customer'],
    icon: <CustomerDuotoneIcon size={18} />,
    largeIcon: <CustomerDuotoneIcon size={26} />,
    color: moduleColors.customer.main,
    softBg: moduleColors.customer.soft,
  },
  {
    id: 'company-management-simple',
    title: 'Syarikat',
    shortTitle: 'Syarikat',
    description: 'Dashboard prestasi syarikat, staf dan pelan perniagaan',
    tag: 'Syarikat',
    route: '/company-management-dashboard',
    matchPrefixes: ['/company-management'],
    icon: <CompanyDuotoneIcon size={18} />,
    largeIcon: <CompanyDuotoneIcon size={26} />,
    color: moduleColors.company.main,
    softBg: moduleColors.company.soft,
    subRoutes: [
      { label: 'Dashboard', to: '/company-management-dashboard', exact: true, icon: <DashboardIcon fontSize="small" /> },
      { label: 'Syarikat', to: '/company-management', exact: true, icon: <ApartmentIcon fontSize="small" /> },
      { label: 'Staf', to: '/company-management-staff', exact: true, icon: <StaffIcon fontSize="small" /> },
      { label: 'Pelan', to: '/company-management-plans', exact: true, icon: <PlanIcon fontSize="small" /> },
    ],
  },
  {
    id: 'members',
    title: 'Ahli',
    shortTitle: 'Ahli',
    description: 'Profil ahli, maklumat keluarga dan penilaian keahlian',
    tag: 'Ahli',
    route: '/members',
    matchPrefixes: ['/members', '/member-detail'],
    icon: <MembersDuotoneIcon size={18} />,
    largeIcon: <MembersDuotoneIcon size={26} />,
    color: moduleColors.members.main,
    softBg: moduleColors.members.soft,
  },
  {
    id: 'todo-list',
    title: 'Senarai Tugas',
    shortTitle: 'Tugas',
    description: 'Urus, tapis dan pantau tugas harian mengikut syarikat',
    tag: 'Tugas',
    route: '/todo-list',
    matchPrefixes: ['/todo-list'],
    icon: <TodoDuotoneIcon size={18} />,
    largeIcon: <TodoDuotoneIcon size={26} />,
    color: moduleColors.todo.main,
    softBg: moduleColors.todo.soft,
  },
  {
    id: 'projects',
    title: 'Projek',
    shortTitle: 'Projek',
    description: 'Urus aset, premis, stok dan status semua projek',
    tag: 'Projek',
    route: '/projects',
    matchPrefixes: ['/projects'],
    icon: <ProjectDuotoneIcon size={18} />,
    largeIcon: <ProjectDuotoneIcon size={26} />,
    color: moduleColors.projects.main,
    softBg: moduleColors.projects.soft,
  },
  {
    id: 'users',
    title: 'Pengurusan User',
    shortTitle: 'User',
    description: 'Urus akaun pengguna, peranan Admin/User, akses menu & reset kata laluan',
    tag: 'Admin',
    route: '/users',
    matchPrefixes: ['/users'],
    adminOnly: true,
    icon: <UserDuotoneIcon size={18} />,
    largeIcon: <UserDuotoneIcon size={26} />,
    color: '#0D5C42',
    softBg: '#ECF7F2',
  },
]

export const HOME_NAV = {
  id: 'home',
  title: 'Utama',
  shortTitle: 'Utama',
  route: '/home',
  matchPrefixes: ['/home'],
  icon: <HomeDuotoneIcon size={18} />,
}

export const JUALAN_TABS = NAV_MODULES.find((m) => m.id === 'jualan-sabun').subRoutes
export const COMPANY_TABS = NAV_MODULES.find((m) => m.id === 'company-management-simple').subRoutes

export function getAllowedModules(user) {
  const isAdmin = user?.role === 'admin'
  const baseModules = NAV_MODULES.filter((m) => !m.adminOnly || isAdmin)
  if (!user || user.allowed_menu === 'all') return baseModules
  const allowed = String(user.allowed_menu || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  return baseModules.filter((m) => (m.adminOnly && isAdmin) || allowed.includes(m.id))
}

export function getModuleForPath(pathname) {
  if (pathname === '/home') return HOME_NAV
  return (
    NAV_MODULES.find((m) =>
      m.matchPrefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`) || pathname.startsWith(`${prefix}-`))
    ) || HOME_NAV
  )
}
