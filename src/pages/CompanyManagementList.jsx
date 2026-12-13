import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Drawer,
  Grid,
  IconButton,
  Skeleton,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  Add as AddIcon,
  Close as CloseIcon,
  ArrowForward as ArrowForwardIcon,
} from "@mui/icons-material";
import { companyManagementAPI } from "../api/company-management";
import { PageHeader, ModuleTabs } from "../components/ui";
import { COMPANY_TABS } from "../config/navigation";

const INITIAL_COMPANIES = [
  {
    id: 1,
    name: "Insafora Ventures Sdn Bhd",
    industry: "Restoran (Retail F&B)",
    employees: 50,
    revenue: 3500000,
    growth: 12,
    status: "active",
    color: "#1976d2",
    ceo: "Tn Mohd Shukri",
    staff: ["Tn Fadhil Yasin", "Tn Mohd Shukri"],
    plans: [
      { id: 1, title: "Restoran Luar Negara Expansion", status: "planning", deadline: "2024-12-31" },
      { id: 2, title: "Foodtruck Operations", status: "in-progress", deadline: "2024-11-30" },
    ],
  },
  {
    id: 2,
    name: "Manufacturing Syarikat",
    industry: "Perkilangan (Manufacturing)",
    employees: 35,
    revenue: 2800000,
    growth: 8,
    status: "active",
    color: "#2e7d32",
    ceo: "Tn Nik Hazani",
    staff: ["Tn Nik Hazani", "Tn Amin", "En Ridwan"],
    plans: [
      { id: 1, title: "Kilang Roti & Mi Setup", status: "completed", deadline: "2024-10-15" },
      { id: 2, title: "Produk Retort Development", status: "in-progress", deadline: "2024-11-20" },
    ],
  },
  {
    id: 3,
    name: "Fateh Livestock",
    industry: "Penternakan (Livestock)",
    employees: 25,
    revenue: 1800000,
    growth: 15,
    status: "active",
    color: "#9c27b0",
    ceo: "Tn Anuar",
    staff: ["Tn Anuar", "En Kamil Abdullah"],
    plans: [
      { id: 1, title: "Ternakan Lembu Expansion", status: "planning", deadline: "2024-12-01" },
      { id: 2, title: "Produk Fateh Development", status: "in-progress", deadline: "2024-10-30" },
    ],
  },
  {
    id: 4,
    name: "Agrotech Solutions",
    industry: "Pertanian (Agrotech)",
    employees: 30,
    revenue: 2200000,
    growth: 18,
    status: "active",
    color: "#ff9800",
    ceo: "Tn Hamdi",
    staff: ["Tn Hamdi", "Cik Kak Ngah", "En Arobi"],
    plans: [
      { id: 1, title: "Pertanian Fertigasi Moden", status: "planning", deadline: "2024-12-15" },
      { id: 2, title: "Greenhouse Setup", status: "in-progress", deadline: "2024-11-15" },
    ],
  },
  {
    id: 5,
    name: "Import Export Supply Chain",
    industry: "Import Eksport (Supply Chain)",
    employees: 40,
    revenue: 4500000,
    growth: 10,
    status: "active",
    color: "#4caf50",
    ceo: "Tn Nik Fateh",
    staff: ["Tn Nik Fateh", "En Nik Hishamuddin"],
    plans: [
      { id: 1, title: "Import Bahan Mentah", status: "completed", deadline: "2024-10-01" },
      { id: 2, title: "Export Market Expansion", status: "in-progress", deadline: "2024-12-01" },
    ],
  },
];

const emptyCompany = {
  name: "", industry: "", employees: 0, revenue: 0, growth: 0,
  status: "active", color: "#0D5C42", ceo: "", staff: [], plans: [],
};

const statusChipColor = { active: "success", inactive: "error", pending: "warning" };

function CompanyManagementList() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddCompany, setShowAddCompany] = useState(false);
  const [newCompany, setNewCompany] = useState(emptyCompany);
  const [mobileCompanyList, setMobileCompanyList] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await companyManagementAPI.getCompanies(localStorage.getItem('token'));
      if (response.success) {
        setCompanies(response.data);
      } else {
        setError(response.error || 'Failed to fetch companies');
      }
    } catch (err) {
      setError('Failed to connect to server');
      setCompanies(INITIAL_COMPANIES);
    } finally {
      setLoading(false);
    }
  };

  const handleCompanyClick = (company) => {
    navigate(`/company-management/${company.id}`);
  };

  const handleAddCompany = async () => {
    if (newCompany.name.trim()) {
      try {
        const companyData = {
          ...newCompany,
          employees: parseInt(newCompany.employees) || 0,
          revenue: parseFloat(newCompany.revenue) || 0,
          growth: parseFloat(newCompany.growth) || 0,
        };
        const response = await companyManagementAPI.createCompany(localStorage.getItem('token'), companyData);
        if (response.success) {
          setCompanies([...companies, response.data]);
          setNewCompany(emptyCompany);
          setShowAddCompany(false);
        } else {
          setError(response.error || 'Failed to create company');
        }
      } catch (err) {
        setError('Failed to add company');
      }
    }
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('ms-MY', {
      style: 'currency', currency: 'MYR', minimumFractionDigits: 0,
    }).format(amount);

  const set = (field) => (e) => setNewCompany({ ...newCompany, [field]: e.target.value });

  return (
    <Box>
      <PageHeader
        title="Senarai Syarikat"
        subtitle="Urus syarikat dan pantau prestasi operasi"
        tabs={<ModuleTabs items={COMPANY_TABS} />}
        actions={
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setShowAddCompany(true)}>
            Tambah Syarikat
          </Button>
        }
      />

      {/* Mobile Company List Drawer */}
      <Drawer anchor="right" open={isMobile && mobileCompanyList} onClose={() => setMobileCompanyList(false)}>
        <Box sx={{ width: "80vw", maxWidth: 320, height: "100%", display: "flex", flexDirection: "column" }}>
          <Box sx={{ p: 2, borderBottom: 1, borderColor: "divider", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Typography variant="h6">Companies</Typography>
            <IconButton onClick={() => setMobileCompanyList(false)}><CloseIcon /></IconButton>
          </Box>
          <Box sx={{ p: 2, overflowY: "auto" }}>
            {companies.map(company => (
              <Card key={company.id} sx={{ mb: 1.5 }}>
                <CardActionArea onClick={() => { setMobileCompanyList(false); handleCompanyClick(company); }}>
                  <CardContent sx={{ "&:last-child": { pb: 2 } }}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 0.5 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>{company.name}</Typography>
                      <Chip label={company.status} size="small" color={statusChipColor[company.status] || "default"} />
                    </Box>
                    <Typography variant="body2" color="text.secondary">{company.industry}</Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>
                      {company.employees} employees · {formatCurrency(company.revenue)}
                    </Typography>
                  </CardContent>
                </CardActionArea>
              </Card>
            ))}
          </Box>
        </Box>
      </Drawer>

      {/* Main Content */}
      <Box>
        {error && (
          <Alert
            severity="warning" sx={{ mb: 2 }}
            action={<Button size="small" onClick={fetchCompanies}>Retry</Button>}
          >
            {error}
          </Alert>
        )}

        {/* Company Cards Grid */}
        <Grid container spacing={isMobile ? 2 : 3}>
          {loading ? (
            Array.from({ length: 4 }).map((_, index) => (
              <Grid item xs={12} sm={6} lg={4} key={`skeleton-${index}`}>
                <Card>
                  <CardContent>
                    <Skeleton variant="text" width="60%" height={28} />
                    <Skeleton variant="text" width="40%" />
                    <Grid container spacing={1} sx={{ my: 2 }}>
                      {[1, 2, 3, 4].map(i => (
                        <Grid item xs={6} key={i}>
                          <Skeleton variant="text" width="50%" />
                          <Skeleton variant="text" width="80%" />
                        </Grid>
                      ))}
                    </Grid>
                    <Skeleton variant="rectangular" height={48} sx={{ borderRadius: 1 }} />
                  </CardContent>
                </Card>
              </Grid>
            ))
          ) : (
            companies.map(company => (
              <Grid item xs={12} sm={6} lg={4} key={company.id}>
                <Card
                  sx={{ height: "100%", cursor: "pointer", transition: "box-shadow 0.2s", "&:hover": { boxShadow: 6 } }}
                  onClick={() => handleCompanyClick(company)}
                >
                  <CardActionArea sx={{ height: "100%" }}>
                    <CardContent>
                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 1 }}>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography variant="h6" sx={{ fontWeight: 600, wordBreak: "break-word" }} noWrap>
                            {company.name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" noWrap>
                            {company.industry}
                          </Typography>
                        </Box>
                        <Chip
                          label={company.status}
                          size="small"
                          color={statusChipColor[company.status] || "default"}
                          sx={{ ml: 1 }}
                        />
                      </Box>

                      <Grid container spacing={1.5} sx={{ mb: 2 }}>
                        {[
                          { label: "Employees", value: company.employees, color: company.color || "primary.main" },
                          { label: "Revenue", value: formatCurrency(company.revenue), color: company.color || "primary.main" },
                          { label: "Growth", value: `${company.growth > 0 ? "+" : ""}${company.growth}%`, color: company.growth > 0 ? "success.main" : "error.main" },
                        ].map(s => (
                          <Grid item xs={4} key={s.label}>
                            <Typography variant="caption" color="text.secondary" display="block">{s.label}</Typography>
                            <Typography variant="h6" sx={{ color: s.color, fontWeight: 600, fontSize: 18 }}>{s.value}</Typography>
                          </Grid>
                        ))}
                      </Grid>

                      <Box sx={{ p: 1.5, bgcolor: "background.default", borderRadius: 1 }}>
                        <Typography variant="caption" color="text.secondary" display="block">CEO</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>{company.ceo}</Typography>
                      </Box>
                    </CardContent>
                  </CardActionArea>
                </Card>
              </Grid>
            ))
          )}
        </Grid>

        {/* Empty State */}
        {companies.length === 0 && !loading && (
          <Card sx={{ textAlign: "center", py: 6 }}>
            <Avatar sx={{ width: 64, height: 64, mx: "auto", mb: 2, bgcolor: "primary.light", fontSize: 32 }}>
              🏢
            </Avatar>
            <Typography variant="h6" sx={{ mb: 0.5 }}>No Companies Yet</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Start by adding your first company to manage
            </Typography>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => setShowAddCompany(true)}>
              Add Your First Company
            </Button>
          </Card>
        )}
      </Box>

      {/* Add Company Dialog */}
      <Dialog open={showAddCompany} onClose={() => setShowAddCompany(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add New Company</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12}>
              <TextField fullWidth label="Company Name" value={newCompany.name} onChange={set("name")} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Industry" value={newCompany.industry} onChange={set("industry")} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth type="number" label="Employees" value={newCompany.employees} onChange={set("employees")} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth type="number" label="Revenue (RM)" value={newCompany.revenue} onChange={set("revenue")} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth type="number" label="Growth (%)" value={newCompany.growth} onChange={set("growth")} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="CEO" value={newCompany.ceo} onChange={set("ceo")} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setShowAddCompany(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleAddCompany} disabled={!newCompany.name.trim()}>
            Add Company
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default CompanyManagementList;
