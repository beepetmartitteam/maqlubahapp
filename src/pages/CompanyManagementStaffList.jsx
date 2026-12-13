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
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  MenuItem,
  Skeleton,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { Add as AddIcon } from "@mui/icons-material";
import { companyManagementAPI } from "../api/company-management";
import { PageHeader, ModuleTabs } from "../components/ui";
import { COMPANY_TABS } from "../config/navigation";

const INITIAL_STAFF = [
  {
    id: 1, name: "Tn Mohd Shukri", position: "CEO", department: "Management",
    email: "mohd.shukri@insafora.com", phone: "+60123456789", companyId: 1,
    companyName: "Insafora Ventures Sdn Bhd", status: "active", joinDate: "2020-01-15",
    salary: 15000, performance: 95,
    skills: ["Leadership", "Strategic Planning", "Business Development"],
  },
  {
    id: 2, name: "Tn Fadhil Yasin", position: "Operations Manager", department: "Operations",
    email: "fadhil.yasin@insafora.com", phone: "+60123456790", companyId: 1,
    companyName: "Insafora Ventures Sdn Bhd", status: "active", joinDate: "2020-03-20",
    salary: 8000, performance: 88,
    skills: ["Operations", "Team Management", "Process Optimization"],
  },
  {
    id: 3, name: "Tn Nik Hazani", position: "CEO", department: "Management",
    email: "nik.hazani@manufacturing.com", phone: "+60123456791", companyId: 2,
    companyName: "Manufacturing Syarikat", status: "active", joinDate: "2019-06-10",
    salary: 12000, performance: 92,
    skills: ["Manufacturing", "Quality Control", "Supply Chain"],
  },
  {
    id: 4, name: "Tn Amin", position: "Production Manager", department: "Production",
    email: "amin@manufacturing.com", phone: "+60123456792", companyId: 2,
    companyName: "Manufacturing Syarikat", status: "active", joinDate: "2019-08-15",
    salary: 7000, performance: 85,
    skills: ["Production Planning", "Quality Assurance", "Team Leadership"],
  },
  {
    id: 5, name: "Tn Anuar", position: "CEO", department: "Management",
    email: "anuar@fatehlivestock.com", phone: "+60123456793", companyId: 3,
    companyName: "Fateh Livestock", status: "active", joinDate: "2021-02-01",
    salary: 10000, performance: 90,
    skills: ["Livestock Management", "Agriculture", "Business Strategy"],
  },
];

const DEPARTMENTS = ["Management", "Operations", "Production", "Sales", "HR", "Finance"];

const emptyStaff = {
  name: "", position: "", department: "", email: "", phone: "",
  companyId: "", status: "active", joinDate: "", salary: 0, performance: 0, skills: [],
};

const statusChipColor = { active: "success", inactive: "error", pending: "warning" };

function CompanyManagementStaffList() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [staff, setStaff] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddStaff, setShowAddStaff] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCompany, setFilterCompany] = useState("");
  const [filterDepartment, setFilterDepartment] = useState("");
  const [newStaff, setNewStaff] = useState(emptyStaff);
  const navigate = useNavigate();

  useEffect(() => {
    fetchStaff();
    fetchCompanies();
  }, []);

  const fetchStaff = async () => {
    try {
      setLoading(true);
      setStaff(INITIAL_STAFF);
    } catch (err) {
      setError('Failed to connect to server');
      setStaff(INITIAL_STAFF);
    } finally {
      setLoading(false);
    }
  };

  const fetchCompanies = async () => {
    try {
      const response = await companyManagementAPI.getCompanies(localStorage.getItem('token'));
      if (response.success) {
        setCompanies(response.data);
      }
    } catch (err) {
      setCompanies([
        { id: 1, name: "Insafora Ventures Sdn Bhd" },
        { id: 2, name: "Manufacturing Syarikat" },
        { id: 3, name: "Fateh Livestock" },
      ]);
    }
  };

  const handleStaffClick = (staffMember) => {
    navigate(`/company-management/${staffMember.companyId}`);
  };

  const handleAddStaff = async () => {
    if (newStaff.name.trim() && newStaff.companyId) {
      try {
        const staffData = {
          ...newStaff,
          salary: parseFloat(newStaff.salary) || 0,
          performance: parseInt(newStaff.performance) || 0,
          companyId: parseInt(newStaff.companyId),
        };
        const newStaffWithId = {
          ...staffData,
          id: Date.now(),
          companyName: companies.find(c => c.id === parseInt(staffData.companyId))?.name || "Unknown Company",
        };
        setStaff([...staff, newStaffWithId]);
        setNewStaff(emptyStaff);
        setShowAddStaff(false);
      } catch (err) {
        setError('Failed to add staff member');
      }
    }
  };

  const getPerformanceColor = (performance) =>
    performance >= 90 ? "success.main" : performance >= 75 ? "warning.main" : "error.main";

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('ms-MY', {
      style: 'currency', currency: 'MYR', minimumFractionDigits: 0,
    }).format(amount);

  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString('en-MY', {
      day: 'numeric', month: 'short', year: 'numeric',
    });

  const filteredStaff = staff.filter(staffMember => {
    const matchesSearch = staffMember.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      staffMember.position.toLowerCase().includes(searchTerm.toLowerCase()) ||
      staffMember.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCompany = !filterCompany || staffMember.companyId === parseInt(filterCompany);
    const matchesDepartment = !filterDepartment || staffMember.department === filterDepartment;
    return matchesSearch && matchesCompany && matchesDepartment;
  });

  const avgPerformance = staff.length
    ? Math.round(staff.reduce((acc, s) => acc + s.performance, 0) / staff.length)
    : 0;

  const set = (field) => (e) => setNewStaff({ ...newStaff, [field]: e.target.value });

  return (
    <Box>
      <PageHeader
        title="Pengurusan Staf"
        subtitle="Urus staf di semua syarikat"
        tabs={<ModuleTabs items={COMPANY_TABS} />}
        actions={
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setShowAddStaff(true)}>
            Tambah Staf
          </Button>
        }
      />

      <Box>
        {error && (
          <Alert severity="warning" sx={{ mb: 2 }}
            action={<Button size="small" onClick={fetchStaff}>Retry</Button>}>
            {error}
          </Alert>
        )}

        {/* Filters */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <TextField fullWidth label="Search Staff" value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by name, position, or email..." />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField select fullWidth label="Company" value={filterCompany}
                  onChange={(e) => setFilterCompany(e.target.value)}>
                  <MenuItem value="">All Companies</MenuItem>
                  {companies.map(company => (
                    <MenuItem key={company.id} value={company.id}>{company.name}</MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField select fullWidth label="Department" value={filterDepartment}
                  onChange={(e) => setFilterDepartment(e.target.value)}>
                  <MenuItem value="">All Departments</MenuItem>
                  {DEPARTMENTS.map(d => <MenuItem key={d} value={d}>{d}</MenuItem>)}
                </TextField>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Stats */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2 }}>Staff Overview</Typography>
            <Grid container spacing={2}>
              {[
                { label: "Total Staff", value: staff.length, color: "primary.main" },
                { label: "Active Staff", value: staff.filter(s => s.status === 'active').length, color: "success.main" },
                { label: "Companies", value: companies.length, color: "warning.main" },
                { label: "Avg Performance", value: `${avgPerformance}%`, color: "secondary.main" },
              ].map(s => (
                <Grid item xs={6} md={3} key={s.label}>
                  <Box sx={{ textAlign: "center" }}>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: s.color }}>{s.value}</Typography>
                    <Typography variant="body2" color="text.secondary">{s.label}</Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>

        {/* Staff Cards */}
        <Grid container spacing={isMobile ? 2 : 3}>
          {loading ? (
            Array.from({ length: 3 }).map((_, index) => (
              <Grid item xs={12} sm={6} lg={4} key={`skeleton-${index}`}>
                <Card><CardContent>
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
                </CardContent></Card>
              </Grid>
            ))
          ) : (
            filteredStaff.map(staffMember => (
              <Grid item xs={12} sm={6} lg={4} key={staffMember.id}>
                <Card sx={{ height: "100%", cursor: "pointer", transition: "box-shadow 0.2s", "&:hover": { boxShadow: 6 } }}
                  onClick={() => handleStaffClick(staffMember)}>
                  <CardActionArea sx={{ height: "100%" }}>
                    <CardContent>
                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 1 }}>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography variant="h6" sx={{ fontWeight: 600 }} noWrap>{staffMember.name}</Typography>
                          <Typography variant="body2" color="text.secondary" noWrap>
                            {staffMember.position} • {staffMember.companyName}
                          </Typography>
                        </Box>
                        <Chip label={staffMember.status} size="small"
                          color={statusChipColor[staffMember.status] || "default"} sx={{ ml: 1 }} />
                      </Box>

                      <Grid container spacing={1.5} sx={{ mb: 2 }}>
                        {[
                          { label: "Department", value: staffMember.department },
                          { label: "Salary", value: formatCurrency(staffMember.salary), color: "primary.main" },
                          { label: "Performance", value: `${staffMember.performance}%`, color: getPerformanceColor(staffMember.performance) },
                        ].map(s => (
                          <Grid item xs={4} key={s.label}>
                            <Typography variant="caption" color="text.secondary" display="block">{s.label}</Typography>
                            <Typography variant="body2" sx={{ fontWeight: 600, color: s.color || "text.primary" }}>{s.value}</Typography>
                          </Grid>
                        ))}
                      </Grid>

                      <Box sx={{ p: 1.5, bgcolor: "background.default", borderRadius: 1, mb: 1.5 }}>
                        <Typography variant="caption" color="text.secondary" display="block">Contact</Typography>
                        <Typography variant="caption" display="block">📧 {staffMember.email}</Typography>
                        <Typography variant="caption" display="block">📱 {staffMember.phone}</Typography>
                      </Box>

                      {staffMember.skills?.length > 0 && (
                        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75, mb: 1 }}>
                          {staffMember.skills.map((skill, index) => (
                            <Chip key={index} label={skill} size="small" variant="outlined" />
                          ))}
                        </Box>
                      )}

                      <Typography variant="caption" color="text.secondary">
                        Joined: {formatDate(staffMember.joinDate)}
                      </Typography>
                    </CardContent>
                  </CardActionArea>
                </Card>
              </Grid>
            ))
          )}
        </Grid>

        {/* Empty State */}
        {filteredStaff.length === 0 && !loading && (
          <Card sx={{ textAlign: "center", py: 6 }}>
            <Avatar sx={{ width: 64, height: 64, mx: "auto", mb: 2, bgcolor: "primary.light", fontSize: 32 }}>
              👥
            </Avatar>
            <Typography variant="h6" sx={{ mb: 0.5 }}>No Staff Found</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              {searchTerm || filterCompany || filterDepartment
                ? "Try adjusting your filters or search terms"
                : "Start by adding your first staff member"}
            </Typography>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => setShowAddStaff(true)}>
              Add Staff Member
            </Button>
          </Card>
        )}
      </Box>

      {/* Add Staff Dialog */}
      <Dialog open={showAddStaff} onClose={() => setShowAddStaff(false)} maxWidth="sm" fullWidth scroll="paper">
        <DialogTitle>Add New Staff Member</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth required label="Name" value={newStaff.name} onChange={set("name")} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Position" value={newStaff.position} onChange={set("position")} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField select fullWidth label="Department" value={newStaff.department} onChange={set("department")}>
                <MenuItem value="">Select Department</MenuItem>
                {DEPARTMENTS.map(d => <MenuItem key={d} value={d}>{d}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField select fullWidth required label="Company" value={newStaff.companyId} onChange={set("companyId")}>
                <MenuItem value="">Select Company</MenuItem>
                {companies.map(company => (
                  <MenuItem key={company.id} value={company.id}>{company.name}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth type="email" label="Email" value={newStaff.email} onChange={set("email")} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth type="tel" label="Phone" value={newStaff.phone} onChange={set("phone")} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth type="number" label="Salary (RM)" value={newStaff.salary} onChange={set("salary")} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth type="number" label="Performance (%)" value={newStaff.performance}
                onChange={set("performance")} inputProps={{ min: 0, max: 100 }} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setShowAddStaff(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleAddStaff}
            disabled={!newStaff.name.trim() || !newStaff.companyId}>
            Add Staff
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default CompanyManagementStaffList;
