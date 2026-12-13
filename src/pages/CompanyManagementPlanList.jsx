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
  LinearProgress,
  MenuItem,
  Skeleton,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { Add as AddIcon, CheckCircle as CheckIcon } from "@mui/icons-material";
import { companyManagementAPI } from "../api/company-management";
import { PageHeader, ModuleTabs } from "../components/ui";
import { COMPANY_TABS } from "../config/navigation";

const INITIAL_PLANS = [
  {
    id: 1,
    title: "Restoran Luar Negara Expansion",
    description: "Expand restaurant operations to international markets including Singapore and Thailand",
    status: "planning", priority: "high", companyId: 1,
    companyName: "Insafora Ventures Sdn Bhd",
    startDate: "2024-01-01", deadline: "2024-12-31", budget: 500000, progress: 25,
    assignedTeam: ["Tn Mohd Shukri", "Tn Fadhil Yasin"],
    category: "Expansion",
    milestones: [
      { title: "Market Research", completed: true, dueDate: "2024-03-31" },
      { title: "Legal Setup", completed: false, dueDate: "2024-06-30" },
      { title: "Location Selection", completed: false, dueDate: "2024-09-30" },
    ],
  },
  {
    id: 2,
    title: "Foodtruck Operations",
    description: "Launch mobile food truck business for urban areas and events",
    status: "in-progress", priority: "medium", companyId: 1,
    companyName: "Insafora Ventures Sdn Bhd",
    startDate: "2024-02-01", deadline: "2024-11-30", budget: 150000, progress: 60,
    assignedTeam: ["Tn Fadhil Yasin"],
    category: "New Business",
    milestones: [
      { title: "Vehicle Purchase", completed: true, dueDate: "2024-03-15" },
      { title: "Equipment Setup", completed: true, dueDate: "2024-05-01" },
      { title: "Launch Operations", completed: false, dueDate: "2024-07-01" },
    ],
  },
  {
    id: 3,
    title: "Kilang Roti & Mi Setup",
    description: "Establish modern bakery and noodle manufacturing facility",
    status: "completed", priority: "high", companyId: 2,
    companyName: "Manufacturing Syarikat",
    startDate: "2024-01-15", deadline: "2024-10-15", budget: 800000, progress: 100,
    assignedTeam: ["Tn Nik Hazani", "Tn Amin"],
    category: "Infrastructure",
    milestones: [
      { title: "Factory Setup", completed: true, dueDate: "2024-05-01" },
      { title: "Equipment Installation", completed: true, dueDate: "2024-07-01" },
      { title: "Production Start", completed: true, dueDate: "2024-10-15" },
    ],
  },
  {
    id: 4,
    title: "Produk Retort Development",
    description: "Research and develop new retort packaging products",
    status: "in-progress", priority: "medium", companyId: 2,
    companyName: "Manufacturing Syarikat",
    startDate: "2024-06-01", deadline: "2024-11-20", budget: 200000, progress: 45,
    assignedTeam: ["Tn Amin"],
    category: "R&D",
    milestones: [
      { title: "Research Phase", completed: true, dueDate: "2024-07-31" },
      { title: "Prototype Development", completed: false, dueDate: "2024-09-30" },
      { title: "Testing & Validation", completed: false, dueDate: "2024-11-20" },
    ],
  },
  {
    id: 5,
    title: "Ternakan Lembu Expansion",
    description: "Expand cattle farming operations and increase herd capacity",
    status: "planning", priority: "high", companyId: 3,
    companyName: "Fateh Livestock",
    startDate: "2024-03-01", deadline: "2024-12-01", budget: 600000, progress: 15,
    assignedTeam: ["Tn Anuar"],
    category: "Expansion",
    milestones: [
      { title: "Land Acquisition", completed: true, dueDate: "2024-05-31" },
      { title: "Facility Construction", completed: false, dueDate: "2024-09-30" },
      { title: "Livestock Purchase", completed: false, dueDate: "2024-12-01" },
    ],
  },
];

const STATUS_OPTIONS = [
  { value: "planning", label: "Planning" },
  { value: "in-progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
  { value: "on-hold", label: "On Hold" },
];

const CATEGORY_OPTIONS = ["Expansion", "New Business", "Infrastructure", "R&D", "Marketing", "Operations"];
const PRIORITY_OPTIONS = ["low", "medium", "high"];

const emptyPlan = {
  title: "", description: "", status: "planning", priority: "medium", companyId: "",
  startDate: "", deadline: "", budget: 0, category: "", assignedTeam: [], milestones: [],
};

const statusChipColor = {
  planning: "info", "in-progress": "warning", completed: "success", "on-hold": "error",
};
const priorityChipColor = { high: "error", medium: "warning", low: "success" };

function CompanyManagementPlanList() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [plans, setPlans] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddPlan, setShowAddPlan] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCompany, setFilterCompany] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [newPlan, setNewPlan] = useState(emptyPlan);
  const navigate = useNavigate();

  useEffect(() => {
    fetchPlans();
    fetchCompanies();
  }, []);

  const fetchPlans = async () => {
    try {
      setLoading(true);
      setPlans(INITIAL_PLANS);
    } catch (err) {
      setError('Failed to connect to server');
      setPlans(INITIAL_PLANS);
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

  const handlePlanClick = (plan) => {
    navigate(`/company-management/${plan.companyId}`);
  };

  const handleAddPlan = async () => {
    if (newPlan.title.trim() && newPlan.companyId) {
      try {
        const planData = {
          ...newPlan,
          budget: parseFloat(newPlan.budget) || 0,
          companyId: parseInt(newPlan.companyId),
        };
        const newPlanWithId = {
          ...planData,
          id: Date.now(),
          companyName: companies.find(c => c.id === parseInt(planData.companyId))?.name || "Unknown Company",
          progress: 0,
          milestones: [],
        };
        setPlans([...plans, newPlanWithId]);
        setNewPlan(emptyPlan);
        setShowAddPlan(false);
      } catch (err) {
        setError('Failed to add business plan');
      }
    }
  };

  const getProgressColor = (progress) =>
    progress >= 75 ? "success.main" : progress >= 50 ? "warning.main" : progress >= 25 ? "error.light" : "error.main";

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('ms-MY', {
      style: 'currency', currency: 'MYR', minimumFractionDigits: 0,
    }).format(amount);

  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString('en-MY', {
      day: 'numeric', month: 'short', year: 'numeric',
    });

  const filteredPlans = plans.filter(plan => {
    const matchesSearch = plan.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (plan.description || "").toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCompany = !filterCompany || plan.companyId === parseInt(filterCompany);
    const matchesStatus = !filterStatus || plan.status === filterStatus;
    const matchesCategory = !filterCategory || plan.category === filterCategory;
    return matchesSearch && matchesCompany && matchesStatus && matchesCategory;
  });

  const totalBudget = plans.reduce((acc, p) => acc + (p.budget || 0), 0);
  const set = (field) => (e) => setNewPlan({ ...newPlan, [field]: e.target.value });

  return (
    <Box>
      <PageHeader
        title="Pelan Perniagaan"
        subtitle="Urus pelan strategik dan pantau kemajuan di semua syarikat"
        tabs={<ModuleTabs items={COMPANY_TABS} />}
        actions={
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setShowAddPlan(true)}>
            Tambah Pelan
          </Button>
        }
      />

      <Box>
        {error && (
          <Alert severity="warning" sx={{ mb: 2 }}
            action={<Button size="small" onClick={fetchPlans}>Retry</Button>}>
            {error}
          </Alert>
        )}

        {/* Filters */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Grid container spacing={2}>
              <Grid item xs={12} md={3}>
                <TextField fullWidth label="Search Plans" value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by title or description..." />
              </Grid>
              <Grid item xs={12} md={3}>
                <TextField select fullWidth label="Company" value={filterCompany}
                  onChange={(e) => setFilterCompany(e.target.value)}>
                  <MenuItem value="">All Companies</MenuItem>
                  {companies.map(company => (
                    <MenuItem key={company.id} value={company.id}>{company.name}</MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} md={3}>
                <TextField select fullWidth label="Status" value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}>
                  <MenuItem value="">All Status</MenuItem>
                  {STATUS_OPTIONS.map(o => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
                </TextField>
              </Grid>
              <Grid item xs={12} md={3}>
                <TextField select fullWidth label="Category" value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}>
                  <MenuItem value="">All Categories</MenuItem>
                  {CATEGORY_OPTIONS.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                </TextField>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Stats */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2 }}>Plans Overview</Typography>
            <Grid container spacing={2}>
              {[
                { label: "Total Plans", value: plans.length, color: "primary.main" },
                { label: "In Progress", value: plans.filter(p => p.status === 'in-progress').length, color: "warning.main" },
                { label: "Completed", value: plans.filter(p => p.status === 'completed').length, color: "success.main" },
                { label: "Total Budget", value: formatCurrency(totalBudget), color: "secondary.main" },
              ].map(s => (
                <Grid item xs={6} md={3} key={s.label}>
                  <Box sx={{ textAlign: "center" }}>
                    <Typography variant="h5" sx={{ fontWeight: 700, color: s.color }}>{s.value}</Typography>
                    <Typography variant="body2" color="text.secondary">{s.label}</Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>

        {/* Plan Cards */}
        <Grid container spacing={isMobile ? 2 : 3}>
          {loading ? (
            Array.from({ length: 3 }).map((_, index) => (
              <Grid item xs={12} md={6} key={`skeleton-${index}`}>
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
                </CardContent></Card>
              </Grid>
            ))
          ) : (
            filteredPlans.map(plan => (
              <Grid item xs={12} md={6} key={plan.id}>
                <Card sx={{ height: "100%", cursor: "pointer", transition: "box-shadow 0.2s", "&:hover": { boxShadow: 6 } }}
                  onClick={() => handlePlanClick(plan)}>
                  <CardActionArea sx={{ height: "100%" }}>
                    <CardContent>
                      {/* Header */}
                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 1, gap: 1 }}>
                        <Typography variant="h6" sx={{ fontWeight: 600, flex: 1 }}>
                          {plan.title}
                        </Typography>
                        <Box sx={{ display: "flex", gap: 0.5, flexShrink: 0 }}>
                          <Chip label={(plan.status || "").replace('-', ' ')} size="small"
                            color={statusChipColor[plan.status] || "default"} sx={{ textTransform: "capitalize" }} />
                          <Chip label={plan.priority} size="small"
                            color={priorityChipColor[plan.priority] || "default"} sx={{ textTransform: "capitalize" }} />
                        </Box>
                      </Box>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        {plan.description}
                      </Typography>

                      {/* Stats */}
                      <Grid container spacing={1.5} sx={{ mb: 2 }}>
                        {[
                          { label: "Company", value: plan.companyName },
                          { label: "Category", value: plan.category },
                          { label: "Budget", value: formatCurrency(plan.budget), color: "primary.main" },
                          { label: "Deadline", value: formatDate(plan.deadline) },
                        ].map(s => (
                          <Grid item xs={6} key={s.label}>
                            <Typography variant="caption" color="text.secondary" display="block">{s.label}</Typography>
                            <Typography variant="body2" sx={{ fontWeight: 500, color: s.color || "text.primary" }}>{s.value}</Typography>
                          </Grid>
                        ))}
                      </Grid>

                      {/* Progress */}
                      <Box sx={{ mb: 2 }}>
                        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
                          <Typography variant="caption" color="text.secondary">Progress</Typography>
                          <Typography variant="body2" sx={{ fontWeight: 600, color: getProgressColor(plan.progress) }}>
                            {plan.progress}%
                          </Typography>
                        </Box>
                        <LinearProgress
                          variant="determinate" value={plan.progress}
                          sx={{ height: 8, borderRadius: 4, bgcolor: "divider", "& .MuiLinearProgress-bar": { bgcolor: getProgressColor(plan.progress) } }}
                        />
                      </Box>

                      {/* Team */}
                      {plan.assignedTeam?.length > 0 && (
                        <Box sx={{ p: 1.5, bgcolor: "background.default", borderRadius: 1, mb: 1.5 }}>
                          <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 0.75 }}>Assigned Team</Typography>
                          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                            {plan.assignedTeam.map((member, index) => (
                              <Chip key={index} label={member} size="small" variant="outlined" />
                            ))}
                          </Box>
                        </Box>
                      )}

                      {/* Milestones */}
                      {plan.milestones?.length > 0 && (
                        <Box sx={{ mb: 1.5 }}>
                          <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 0.75 }}>Milestones</Typography>
                          <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
                            {plan.milestones.slice(0, 3).map((milestone, index) => (
                              <Box key={index} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                {milestone.completed
                                  ? <CheckIcon sx={{ fontSize: 14, color: "success.main" }} />
                                  : <Box sx={{ width: 12, height: 12, borderRadius: "50%", border: "2px solid", borderColor: "text.secondary", flexShrink: 0 }} />}
                                <Typography variant="caption" sx={{ color: milestone.completed ? "success.main" : "text.secondary" }}>
                                  {milestone.title}
                                </Typography>
                                <Typography variant="caption" color="text.secondary" sx={{ ml: "auto", fontSize: 11 }}>
                                  {formatDate(milestone.dueDate)}
                                </Typography>
                              </Box>
                            ))}
                            {plan.milestones.length > 3 && (
                              <Typography variant="caption" color="text.secondary" sx={{ textAlign: "center" }}>
                                +{plan.milestones.length - 3} more milestones
                              </Typography>
                            )}
                          </Box>
                        </Box>
                      )}

                      <Typography variant="caption" color="text.secondary" sx={{ display: "flex", justifyContent: "space-between" }}>
                        <span>Start: {formatDate(plan.startDate)}</span>
                        <span>End: {formatDate(plan.deadline)}</span>
                      </Typography>
                    </CardContent>
                  </CardActionArea>
                </Card>
              </Grid>
            ))
          )}
        </Grid>

        {/* Empty State */}
        {filteredPlans.length === 0 && !loading && (
          <Card sx={{ textAlign: "center", py: 6 }}>
            <Avatar sx={{ width: 64, height: 64, mx: "auto", mb: 2, bgcolor: "primary.light", fontSize: 32 }}>
              📋
            </Avatar>
            <Typography variant="h6" sx={{ mb: 0.5 }}>No Plans Found</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              {searchTerm || filterCompany || filterStatus || filterCategory
                ? "Try adjusting your filters or search terms"
                : "Start by creating your first business plan"}
            </Typography>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => setShowAddPlan(true)}>
              Create Plan
            </Button>
          </Card>
        )}
      </Box>

      {/* Add Plan Dialog */}
      <Dialog open={showAddPlan} onClose={() => setShowAddPlan(false)} maxWidth="sm" fullWidth scroll="paper">
        <DialogTitle>Create New Business Plan</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12}>
              <TextField fullWidth required label="Plan Title" value={newPlan.title} onChange={set("title")} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth multiline minRows={3} label="Description" value={newPlan.description} onChange={set("description")} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField select fullWidth required label="Company" value={newPlan.companyId} onChange={set("companyId")}>
                <MenuItem value="">Select Company</MenuItem>
                {companies.map(company => (
                  <MenuItem key={company.id} value={company.id}>{company.name}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField select fullWidth label="Category" value={newPlan.category} onChange={set("category")}>
                <MenuItem value="">Select Category</MenuItem>
                {CATEGORY_OPTIONS.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField select fullWidth label="Status" value={newPlan.status} onChange={set("status")}>
                {STATUS_OPTIONS.map(o => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField select fullWidth label="Priority" value={newPlan.priority} onChange={set("priority")}>
                {PRIORITY_OPTIONS.map(p => <MenuItem key={p} value={p} sx={{ textTransform: "capitalize" }}>{p}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth type="date" label="Start Date" value={newPlan.startDate}
                onChange={set("startDate")} InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth type="date" label="Deadline" value={newPlan.deadline}
                onChange={set("deadline")} InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth type="number" label="Budget (RM)" value={newPlan.budget} onChange={set("budget")} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setShowAddPlan(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleAddPlan}
            disabled={!newPlan.title.trim() || !newPlan.companyId}>
            Create Plan
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default CompanyManagementPlanList;
