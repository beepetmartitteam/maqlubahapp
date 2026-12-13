import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  Paper,
  Typography,
} from "@mui/material";
import {
  Apartment as CompaniesIcon,
  Groups as StaffIcon,
  Assignment as PlansIcon,
  AttachMoney as RevenueIcon,
  CheckCircleOutline as ActiveIcon,
} from "@mui/icons-material";
import { companyManagementAPI } from "../api/company-management";
import { PageHeader, ModuleTabs, StatCard } from "../components/ui";
import { COMPANY_TABS } from "../config/navigation";

const CompanyManagementDashboard = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    totalCompanies: 0,
    totalStaff: 0,
    totalPlans: 0,
    totalRevenue: 0,
    averageGrowth: 0,
    activeCompanies: 0,
    plansByStatus: { planning: 0, 'in-progress': 0, completed: 0 },
    companiesByIndustry: {},
    recentActivity: [],
  });

  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await companyManagementAPI.getDashboardData();

      if (response && response.success) {
        const dashboardData = response.data;
        setCompanies(dashboardData.companies || []);
        setStats({
          totalCompanies: dashboardData.overview?.totalCompanies || 0,
          totalStaff: dashboardData.overview?.totalStaff || 0,
          totalPlans: dashboardData.overview?.totalPlans || 0,
          totalRevenue: dashboardData.overview?.totalRevenue || 0,
          averageGrowth: dashboardData.overview?.averageGrowth || 0,
          activeCompanies: dashboardData.overview?.activeCompanies || 0,
          plansByStatus: dashboardData.charts?.plansByStatus || {},
          companiesByIndustry: dashboardData.charts?.companiesByIndustry || {},
          recentActivity: dashboardData.recentActivity || [],
        });
      } else {
        setError('Failed to load dashboard data');
      }
    } catch (err) {
      setError('Error loading dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      'active': '#4caf50', 'inactive': '#f44336', 'pending': '#ff9800',
      'planning': '#2196f3', 'in-progress': '#ff9800', 'completed': '#4caf50',
    };
    return colors[status] || '#666';
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-MY', {
      style: 'currency', currency: 'MYR',
      minimumFractionDigits: 0, maximumFractionDigits: 0,
    }).format(amount);

  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString('en-MY', {
      day: 'numeric', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });

  if (loading) {
    return (
      <Box sx={{ py: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Box sx={{ textAlign: "center" }}>
          <CircularProgress size={40} sx={{ mb: 2 }} />
          <Typography color="text.secondary">Memuatkan Dashboard…</Typography>
        </Box>
      </Box>
    );
  }

  if (error) {
    return (
      <Box>
        <PageHeader title="Pengurusan Syarikat" tabs={<ModuleTabs items={COMPANY_TABS} />} />
        <Paper sx={{ p: 4, textAlign: "center", maxWidth: 420, mx: "auto" }}>
          <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>
          <Button variant="contained" onClick={fetchDashboardData}>Cuba Lagi</Button>
        </Paper>
      </Box>
    );
  }

  const statCards = [
    { label: "Jumlah Syarikat", value: stats.totalCompanies, sub: `${stats.activeCompanies} aktif`, icon: <CompaniesIcon fontSize="small" />, color: "info.main", softBg: "info.light", onClick: () => navigate('/company-management') },
    { label: "Jumlah Staf", value: stats.totalStaff, sub: "Semua syarikat", icon: <StaffIcon fontSize="small" />, color: "success.main", softBg: "success.light", onClick: () => navigate('/company-management-staff') },
    { label: "Pelan Perniagaan", value: stats.totalPlans, sub: "Pelan aktif", icon: <PlansIcon fontSize="small" />, color: "warning.main", softBg: "warning.light", onClick: () => navigate('/company-management-plans') },
    { label: "Jumlah Hasil", value: formatCurrency(stats.totalRevenue), sub: `Purata pertumbuhan: ${stats.averageGrowth}%`, icon: <RevenueIcon fontSize="small" />, color: "primary.main", softBg: "brand.50" },
    { label: "Syarikat Aktif", value: stats.activeCompanies, sub: "Sedang beroperasi", icon: <ActiveIcon fontSize="small" />, color: "success.main", softBg: "success.light" },
  ];

  return (
    <Box>
      <PageHeader
        title="Pengurusan Syarikat"
        subtitle="Gambaran keseluruhan syarikat, staf dan pelan perniagaan"
        tabs={<ModuleTabs items={COMPANY_TABS} />}
        badge={
          <Chip
            label={`Dikemas kini ${new Date().toLocaleTimeString()}`}
            size="small"
            sx={{ bgcolor: "brand.50", color: "primary.main" }}
          />
        }
      />

      {/* Stats Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {statCards.map(s => (
          <Grid item xs={12} sm={6} md={4} key={s.label}>
            <StatCard
              label={s.label}
              value={s.value}
              sub={s.sub}
              icon={s.icon}
              color={s.color}
              softBg={s.softBg}
              onClick={s.onClick}
            />
          </Grid>
        ))}
      </Grid>

        {/* Charts */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2 }}>📊 Plans by Status</Typography>
                {Object.entries(stats.plansByStatus).map(([status, count]) => (
                  <Box key={status} sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.5 }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Box sx={{ width: 12, height: 12, borderRadius: "50%", bgcolor: getStatusColor(status) }} />
                      <Typography variant="body2" sx={{ textTransform: "capitalize" }}>
                        {status.replace('-', ' ')}
                      </Typography>
                    </Box>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>{count}</Typography>
                  </Box>
                ))}
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2 }}>🏭 Companies by Industry</Typography>
                {Object.entries(stats.companiesByIndustry).slice(0, 6).map(([industry, count]) => (
                  <Box key={industry} sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.5 }}>
                    <Typography variant="body2">{industry}</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>{count}</Typography>
                  </Box>
                ))}
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Recent Activity */}
        <Card>
          <CardContent>
            <Typography
              variant="h6" sx={{ mb: 2, cursor: "pointer" }}
              onClick={() => navigate('/company-management-plans')}
            >
              📈 Recent Activity
            </Typography>
            {stats.recentActivity.length > 0 ? (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                {stats.recentActivity.map((activity, index) => (
                  <Box
                    key={index}
                    sx={{
                      display: "flex", justifyContent: "space-between", alignItems: "center",
                      p: 1.5, bgcolor: "background.default", borderRadius: 1,
                      borderLeft: `4px solid ${activity.color || '#2196f3'}`,
                      flexWrap: "wrap", gap: 1,
                    }}
                  >
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Avatar sx={{ width: 24, height: 24, bgcolor: "info.light", fontSize: 14 }}>
                        {activity.type === 'plan' ? '📋' : activity.type === 'staff' ? '👥' : '🏢'}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>{activity.title}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {activity.company} • {activity.type}
                        </Typography>
                      </Box>
                    </Box>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                      <Chip
                        label={activity.status}
                        size="small"
                        sx={{
                          color: getStatusColor(activity.status),
                          bgcolor: `${getStatusColor(activity.status)}22`,
                          fontWeight: 500, textTransform: "capitalize",
                        }}
                      />
                      <Typography variant="caption" color="text.secondary">
                        {formatDate(activity.date)}
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Box>
            ) : (
              <Box sx={{ textAlign: "center", py: 5, color: "text.secondary" }}>
                <Typography variant="h6" sx={{ mb: 1 }}>No Recent Activity</Typography>
                <Typography variant="body2">
                  Activities will appear here as companies and plans are updated
                </Typography>
              </Box>
            )}
          </CardContent>
        </Card>
    </Box>
  );
};

export default CompanyManagementDashboard;
