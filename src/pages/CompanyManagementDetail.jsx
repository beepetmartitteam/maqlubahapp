import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  MenuItem,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import {
  Add as AddIcon,
  ArrowBack as ArrowBackIcon,
  Close as CloseIcon,
} from "@mui/icons-material";
import { companyManagementAPI } from "../api/company-management";
import { PageHeader, ModuleTabs } from "../components/ui";
import { COMPANY_TABS } from "../config/navigation";
import { todoListAPI } from "../api/todo-list";

const INITIAL_COMPANIES = [
  {
    id: 1, name: "Insafora Ventures Sdn Bhd", industry: "Restoran (Retail F&B)",
    employees: 50, revenue: 3500000, growth: 12, status: "active", color: "#1976d2",
    ceo: "Tn Mohd Shukri", staff: ["Tn Fadhil Yasin", "Tn Mohd Shukri"],
    plans: [
      { id: 1, title: "Restoran Luar Negara Expansion", status: "planning", deadline: "2024-12-31" },
      { id: 2, title: "Foodtruck Operations", status: "in-progress", deadline: "2024-11-30" },
    ],
  },
  {
    id: 2, name: "Manufacturing Syarikat", industry: "Perkilangan (Manufacturing)",
    employees: 35, revenue: 2800000, growth: 8, status: "active", color: "#2e7d32",
    ceo: "Tn Nik Hazani", staff: ["Tn Nik Hazani", "Tn Amin", "En Ridwan"],
    plans: [
      { id: 1, title: "Kilang Roti & Mi Setup", status: "completed", deadline: "2024-10-15" },
      { id: 2, title: "Produk Retort Development", status: "in-progress", deadline: "2024-11-20" },
    ],
  },
  {
    id: 3, name: "Fateh Livestock", industry: "Penternakan (Livestock)",
    employees: 25, revenue: 1800000, growth: 15, status: "active", color: "#9c27b0",
    ceo: "Tn Anuar", staff: ["Tn Anuar", "En Kamil Abdullah"],
    plans: [
      { id: 1, title: "Ternakan Lembu Expansion", status: "planning", deadline: "2024-12-01" },
      { id: 2, title: "Produk Fateh Development", status: "in-progress", deadline: "2024-10-30" },
    ],
  },
  {
    id: 4, name: "Agrotech Solutions", industry: "Pertanian (Agrotech)",
    employees: 30, revenue: 2200000, growth: 18, status: "active", color: "#ff9800",
    ceo: "Tn Hamdi", staff: ["Tn Hamdi", "Cik Kak Ngah", "En Arobi"],
    plans: [
      { id: 1, title: "Pertanian Fertigasi Moden", status: "planning", deadline: "2024-12-15" },
      { id: 2, title: "Greenhouse Setup", status: "in-progress", deadline: "2024-11-15" },
    ],
  },
  {
    id: 5, name: "Import Export Supply Chain", industry: "Import Eksport (Supply Chain)",
    employees: 40, revenue: 4500000, growth: 10, status: "active", color: "#4caf50",
    ceo: "Tn Nik Fateh", staff: ["Tn Nik Fateh", "En Nik Hishamuddin"],
    plans: [
      { id: 1, title: "Import Bahan Mentah", status: "completed", deadline: "2024-10-01" },
      { id: 2, title: "Export Market Expansion", status: "in-progress", deadline: "2024-12-01" },
    ],
  },
];

const statusChipColor = {
  active: "success", inactive: "error", pending: "warning",
  completed: "success", "in-progress": "info", planning: "warning",
};

function CompanyManagementDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  const [showAddStaff, setShowAddStaff] = useState(false);
  const [showAddPlan, setShowAddPlan] = useState(false);
  const [newStaffName, setNewStaffName] = useState("");
  const [newPlan, setNewPlan] = useState({ title: "", status: "planning", deadline: "" });
  const [tasks, setTasks] = useState([]);
  const [tasksLoading, setTasksLoading] = useState(false);

  useEffect(() => { fetchCompany(); }, [id]);

  useEffect(() => {
    if (company && activeTab === 3) fetchTasks();
  }, [company, activeTab]);

  const fetchCompany = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await companyManagementAPI.getCompanyById(id, localStorage.getItem('token'));
      if (response.success) {
        setCompany(response.data);
      } else {
        setError(response.error || 'Failed to fetch company');
        const foundCompany = INITIAL_COMPANIES.find(c => c.id === parseInt(id));
        if (foundCompany) setCompany(foundCompany);
        else navigate('/company-management');
      }
    } catch (err) {
      setError('Failed to connect to server');
      const foundCompany = INITIAL_COMPANIES.find(c => c.id === parseInt(id));
      if (foundCompany) setCompany(foundCompany);
      else navigate('/company-management');
    } finally {
      setLoading(false);
    }
  };

  const handleAddStaff = async () => {
    if (newStaffName.trim() && company) {
      try {
        const response = await companyManagementAPI.addStaff(company.id, { name: newStaffName.trim() }, localStorage.getItem('token'));
        if (response.success) {
          setCompany({ ...company, staff: [...(company.staff || []), response.data] });
          setNewStaffName("");
          setShowAddStaff(false);
        } else {
          setError(response.error || 'Failed to add staff');
        }
      } catch (err) {
        setError('Failed to add staff');
      }
    }
  };

  const handleAddPlan = async () => {
    if (newPlan.title.trim() && company) {
      try {
        const response = await companyManagementAPI.addPlan(company.id, {
          title: newPlan.title.trim(),
          status: newPlan.status,
          deadline: newPlan.deadline,
        }, localStorage.getItem('token'));
        if (response.success) {
          setCompany({
            ...company,
            plans: [...company.plans, {
              id: company.plans.length + 1,
              title: newPlan.title.trim(),
              status: newPlan.status,
              deadline: newPlan.deadline,
            }],
          });
          setNewPlan({ title: "", status: "planning", deadline: "" });
          setShowAddPlan(false);
        } else {
          setError(response.error || 'Failed to add plan');
        }
      } catch (err) {
        setError('Failed to add plan');
      }
    }
  };

  const fetchTasks = async () => {
    try {
      setTasksLoading(true);
      const token = localStorage.getItem('token');
      const data = await todoListAPI.getTodoItems(token, { companyId: company.id });
      if (data.success) setTasks(data.data);
    } catch (err) {
      console.error('Error fetching tasks:', err);
    } finally {
      setTasksLoading(false);
    }
  };

  const toggleTask = async (taskId) => {
    try {
      const token = localStorage.getItem('token');
      const data = await todoListAPI.toggleTodoItem(taskId, token);
      if (data.success) {
        setTasks(tasks.map(task => task.id === taskId ? data.data : task));
      }
    } catch (err) {
      console.error('Error toggling task:', err);
    }
  };

  const deleteTask = async (taskId) => {
    try {
      const token = localStorage.getItem('token');
      await todoListAPI.deleteTodoItem(taskId, token);
      setTasks(tasks.filter(task => task.id !== taskId));
    } catch (err) {
      console.error('Error deleting task:', err);
    }
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('ms-MY', {
      style: 'currency', currency: 'MYR', minimumFractionDigits: 0,
    }).format(amount);

  if (loading) {
    return (
      <Box sx={{ py: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Box sx={{ textAlign: "center" }}>
          <CircularProgress size={40} sx={{ mb: 2 }} />
          <Typography color="text.secondary">Memuatkan syarikat…</Typography>
        </Box>
      </Box>
    );
  }

  if (!company) {
    return (
      <Box sx={{ py: 8, textAlign: "center" }}>
        <Typography variant="h6" sx={{ mb: 1 }}>Syarikat Tidak Dijumpai</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Syarikat yang dicari tidak wujud.
        </Typography>
        <Button variant="contained" onClick={() => navigate('/company-management')}>
          Kembali ke Senarai Syarikat
        </Button>
      </Box>
    );
  }

  const accent = company.color || "#0D5C42";
  const tabLabels = ["Overview", "Team", "Plans", "Tasks", "Reports"];

  return (
    <Box>
      <PageHeader
        title={company.name}
        subtitle={company.industry}
        backTo="/company-management"
        tabs={<ModuleTabs items={COMPANY_TABS} />}
        badge={<Chip label={company.status} size="small" color={statusChipColor[company.status] || "default"} />}
      />

        {error && (
          <Alert severity="warning" sx={{ mb: 2 }}
            action={<Button size="small" onClick={fetchCompany}>Retry</Button>}>
            {error}
          </Alert>
        )}

        {/* Company Overview */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2 }}>Company Overview</Typography>
            <Grid container spacing={2}>
              {[
                { label: "CEO", value: company.ceo },
                { label: "Employees", value: company.employees },
                { label: "Revenue", value: formatCurrency(company.revenue) },
                { label: "Growth", value: `${company.growth > 0 ? "+" : ""}${company.growth}%`, color: company.growth > 0 ? "success.main" : "error.main" },
              ].map(f => (
                <Grid item xs={6} md={3} key={f.label}>
                  <Typography variant="caption" color="text.secondary">{f.label}</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500, color: f.color || "text.primary" }}>{f.value}</Typography>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Card sx={{ mb: 3 }}>
          <Box sx={{ borderBottom: 1, borderColor: "divider", px: 2 }}>
            <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)} variant="scrollable">
              {tabLabels.map(t => <Tab key={t} label={t} />)}
            </Tabs>
          </Box>
          <CardContent>

            {/* Overview */}
            {activeTab === 0 && (
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>Company Performance</Typography>
                <Grid container spacing={2}>
                  {[
                    { value: company.employees, label: "Total Employees" },
                    { value: formatCurrency(company.revenue), label: "Annual Revenue" },
                    { value: `${company.growth > 0 ? "+" : ""}${company.growth}%`, label: "Growth Rate" },
                  ].map(s => (
                    <Grid item xs={12} sm={4} key={s.label}>
                      <Box sx={{ bgcolor: "background.default", p: 2, borderRadius: 1, textAlign: "center" }}>
                        <Typography variant="h4" sx={{ color: accent, fontWeight: 600, mb: 0.5 }}>{s.value}</Typography>
                        <Typography variant="caption" color="text.secondary">{s.label}</Typography>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            )}

            {/* Team */}
            {activeTab === 1 && (
              <Box>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>Team Members</Typography>
                  <Button size="small" variant="contained" startIcon={<AddIcon />}
                    onClick={() => setShowAddStaff(true)} sx={{ bgcolor: accent, "&:hover": { bgcolor: accent, opacity: 0.9 } }}>
                    Add Staff
                  </Button>
                </Box>
                <Box sx={{ display: "grid", gap: 1.5 }}>
                  {(company.staff || []).map((staff, index) => (
                    <Box key={index} sx={{ bgcolor: "background.default", p: 2, borderRadius: 1, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <Box>
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>{staff.name || staff}</Typography>
                        <Typography variant="caption" color="text.secondary">{staff.position || 'Team Member'}</Typography>
                      </Box>
                      <Chip label="Active" size="small" sx={{ bgcolor: `${accent}20`, color: accent, fontWeight: 500 }} />
                    </Box>
                  ))}
                </Box>
              </Box>
            )}

            {/* Plans */}
            {activeTab === 2 && (
              <Box>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>Projects & Plans</Typography>
                  <Button size="small" variant="contained" startIcon={<AddIcon />}
                    onClick={() => setShowAddPlan(true)} sx={{ bgcolor: accent, "&:hover": { bgcolor: accent, opacity: 0.9 } }}>
                    Add Plan
                  </Button>
                </Box>
                <Box sx={{ display: "grid", gap: 2 }}>
                  {(company.plans || []).map((plan) => (
                    <Card key={plan.id} variant="outlined">
                      <CardContent sx={{ "&:last-child": { pb: 2 } }}>
                        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 1 }}>
                          <Box>
                            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>{plan.title}</Typography>
                            <Typography variant="caption" color="text.secondary">
                              Deadline: {new Date(plan.deadline).toLocaleDateString('ms-MY')}
                            </Typography>
                          </Box>
                          <Chip label={plan.status} size="small"
                            color={statusChipColor[plan.status] || "default"} sx={{ textTransform: "capitalize" }} />
                        </Box>
                        <Typography variant="caption" color="text.secondary">
                          Status: {plan.status} • Due {new Date(plan.deadline).toLocaleDateString('ms-MY')}
                        </Typography>
                      </CardContent>
                    </Card>
                  ))}
                </Box>
              </Box>
            )}

            {/* Tasks */}
            {activeTab === 3 && (
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>Company Tasks</Typography>
                {tasksLoading ? (
                  <Box sx={{ textAlign: "center", py: 4 }}><CircularProgress size={28} /></Box>
                ) : tasks.length === 0 ? (
                  <Typography variant="body2" color="text.secondary" sx={{ textAlign: "center", py: 4 }}>
                    No tasks assigned to this company
                  </Typography>
                ) : (
                  <Box sx={{ display: "grid", gap: 1.5 }}>
                    {tasks.map((task) => (
                      <Box
                        key={task.id}
                        sx={{
                          p: 1.75, borderRadius: 1,
                          border: "1px solid", borderColor: "divider",
                          bgcolor: task.completed ? "background.default" : "background.paper",
                          display: "flex", alignItems: "flex-start", gap: 1.5,
                        }}
                      >
                        <Checkbox
                          checked={!!task.completed}
                          onChange={() => toggleTask(task.id)}
                          size="small" sx={{ p: 0.5, mt: 0 }}
                        />
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography
                            variant="body2" sx={{ fontWeight: 500, lineHeight: 1.4 }}
                            color={task.completed ? "text.disabled" : "text.primary"}
                          >
                            {task.text}
                          </Typography>
                          {task.assignee && (
                            <Chip label={task.assignee} size="small" sx={{ mt: 0.75, bgcolor: "primary.light", color: "primary.dark", fontWeight: 600, fontSize: 11 }} />
                          )}
                        </Box>
                        <IconButton size="small" color="error" onClick={() => deleteTask(task.id)}>
                          <CloseIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    ))}
                  </Box>
                )}
              </Box>
            )}

            {/* Reports */}
            {activeTab === 4 && (
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>Reports & Analytics</Typography>
                <Grid container spacing={2}>
                  {[
                    { icon: "📊", title: "Financial Reports", desc: "View detailed financial statements" },
                    { icon: "📈", title: "Performance Metrics", desc: "Track KPIs and performance" },
                  ].map(r => (
                    <Grid item xs={12} sm={6} key={r.title}>
                      <Box sx={{ bgcolor: "background.default", p: 3, borderRadius: 1, textAlign: "center" }}>
                        <Typography variant="h3" sx={{ mb: 1 }}>{r.icon}</Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>{r.title}</Typography>
                        <Typography variant="caption" color="text.secondary">{r.desc}</Typography>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            )}
          </CardContent>
        </Card>

        {/* Add Staff Dialog */}
        <Dialog open={showAddStaff} onClose={() => setShowAddStaff(false)} maxWidth="xs" fullWidth>
          <DialogTitle>Add Team Member</DialogTitle>
          <DialogContent>
            <TextField
              fullWidth autoFocus sx={{ mt: 1 }}
              label="Staff Name" value={newStaffName}
              onChange={(e) => setNewStaffName(e.target.value)}
              placeholder="Enter staff name"
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setShowAddStaff(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleAddStaff} disabled={!newStaffName.trim()} sx={{ bgcolor: accent }}>
              Add Staff
            </Button>
          </DialogActions>
        </Dialog>

        {/* Add Plan Dialog */}
        <Dialog open={showAddPlan} onClose={() => setShowAddPlan(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Add New Plan</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 0.5 }}>
              <Grid item xs={12}>
                <TextField fullWidth label="Plan Title" value={newPlan.title}
                  onChange={(e) => setNewPlan({ ...newPlan, title: e.target.value })} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField select fullWidth label="Status" value={newPlan.status}
                  onChange={(e) => setNewPlan({ ...newPlan, status: e.target.value })}>
                  <MenuItem value="planning">Planning</MenuItem>
                  <MenuItem value="in-progress">In Progress</MenuItem>
                  <MenuItem value="completed">Completed</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth type="date" label="Deadline" value={newPlan.deadline}
                  onChange={(e) => setNewPlan({ ...newPlan, deadline: e.target.value })}
                  InputLabelProps={{ shrink: true }} />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setShowAddPlan(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleAddPlan} disabled={!newPlan.title.trim()} sx={{ bgcolor: accent }}>
              Add Plan
            </Button>
          </DialogActions>
        </Dialog>
    </Box>
  );
}

export default CompanyManagementDetail;
