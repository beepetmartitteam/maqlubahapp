import { useState, useEffect } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  CircularProgress,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import {
  Add as AddIcon,
  DeleteOutline as DeleteIcon,
  Search as SearchIcon,
  FormatListBulleted as AllIcon,
  CheckCircleOutline as DoneIcon,
  PendingActions as PendingIcon,
} from "@mui/icons-material";
import { todoListAPI } from "../api/todo-list";
import { API_BASE_URL, authHeaders } from "../utils/api";
import { PageHeader, StatCard, EmptyState } from "../components/ui";

const DEFAULT_COMPANIES = [];

const FILTERS = [
  { label: "Semua", value: "all" },
  { label: "Selesai", value: "completed" },
  { label: "Belum", value: "pending" },
];

function TodoList() {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState("");
  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [companies, setCompanies] = useState(DEFAULT_COMPANIES);
  const [selectedCompanyId, setSelectedCompanyId] = useState("");
  const [filterCompanyId, setFilterCompanyId] = useState("");

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const data = await todoListAPI.getTodoItems(token);

      if (data.success) {
        setTasks(data.data);
      }
    } catch (err) {
      console.error('Error fetching tasks:', err);
      setError(err.message);
      const savedTasks = localStorage.getItem("todoTasks");
      if (savedTasks) {
        setTasks(JSON.parse(savedTasks));
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchCompanies = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/company-management`, {
        headers: authHeaders()
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data) {
          setCompanies(data.data);
        }
      }
    } catch (err) {
      console.error('Error fetching companies:', err);
    }
  };

  useEffect(() => {
    fetchTasks();
    fetchCompanies();
  }, []);

  const addTask = async () => {
    if (newTask.trim()) {
      const assigneeMatch = newTask.match(/- (.+)$/);
      const assignee = assigneeMatch ? assigneeMatch[1].trim() : "";
      const textWithoutAssignee = assigneeMatch ? newTask.replace(/- .+$/, "").trim() : newTask.trim();

      try {
        const token = localStorage.getItem('token');
        const data = await todoListAPI.createTodoItem(token, {
          text: textWithoutAssignee + (assignee ? ` - ${assignee}` : ""),
          assignee: assignee,
          priority: 'medium',
          companyId: selectedCompanyId ? parseInt(selectedCompanyId) : null
        });

        if (data.success) {
          setTasks([...tasks, data.data]);
          setNewTask("");
          setSelectedCompanyId("");
        }
      } catch (err) {
        console.error('Error adding task:', err);
        const newTaskObj = {
          id: Date.now(),
          text: textWithoutAssignee + (assignee ? ` - ${assignee}` : ""),
          completed: false,
          assignee: assignee,
          companyId: selectedCompanyId ? parseInt(selectedCompanyId) : null
        };
        setTasks([...tasks, newTaskObj]);
        setNewTask("");
        setSelectedCompanyId("");
      }
    }
  };

  const toggleTask = async (id) => {
    try {
      const token = localStorage.getItem('token');
      const data = await todoListAPI.toggleTodoItem(id, token);

      if (data.success) {
        setTasks(tasks.map(task =>
          task.id === id ? data.data : task
        ));
      }
    } catch (err) {
      console.error('Error toggling task:', err);
      setTasks(tasks.map(task =>
        task.id === id ? { ...task, completed: !task.completed } : task
      ));
    }
  };

  const deleteTask = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await todoListAPI.deleteTodoItem(id, token);
      setTasks(tasks.filter(task => task.id !== id));
    } catch (err) {
      console.error('Error deleting task:', err);
      setTasks(tasks.filter(task => task.id !== id));
    }
  };

  const updateTaskCompany = async (taskId, companyId) => {
    try {
      const token = localStorage.getItem('token');
      const data = await todoListAPI.updateTodoItem(taskId, {
        companyId: companyId ? parseInt(companyId) : null
      }, token);

      if (data.success) {
        setTasks(tasks.map(task =>
          task.id === taskId ? { ...task, companyId: companyId ? parseInt(companyId) : null, company: data.data.company } : task
        ));
      }
    } catch (err) {
      console.error('Error updating task company:', err);
      setTasks(tasks.map(task =>
        task.id === taskId ? { ...task, companyId: companyId ? parseInt(companyId) : null } : task
      ));
    }
  };

  const filteredTasks = tasks.filter(task => {
    const matchesFilter =
      filter === "all" ||
      (filter === "completed" && task.completed) ||
      (filter === "pending" && !task.completed);

    const matchesSearch =
      (task.text || "").toLowerCase().includes((searchTerm || "").toLowerCase()) ||
      (task.assignee || "").toLowerCase().includes((searchTerm || "").toLowerCase());

    const matchesCompany =
      !filterCompanyId ||
      (task.companyId === parseInt(filterCompanyId));

    return matchesFilter && matchesSearch && matchesCompany;
  });

  const stats = {
    total: tasks.length,
    completed: tasks.filter(t => t.completed).length,
    pending: tasks.filter(t => !t.completed).length
  };

  if (loading) {
    return (
      <Box sx={{
        minHeight: "100vh", bgcolor: "background.default",
        maxWidth: 480, mx: "auto",
        display: "flex", alignItems: "center", justifyContent: "center",
        flexDirection: "column", gap: 2.5,
      }}>
        <CircularProgress />
        <Typography sx={{ fontSize: 16, color: "primary.dark" }}>Memuat tugas...</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <PageHeader
        title="Senarai Tugas"
        subtitle="Urus, tapis dan pantau tugas harian mengikut syarikat"
      />

      {/* Stats */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={4}>
          <StatCard label="Semua Tugas" value={stats.total} icon={<AllIcon fontSize="small" />} />
        </Grid>
        <Grid item xs={12} sm={4}>
          <StatCard label="Selesai" value={stats.completed} icon={<DoneIcon fontSize="small" />} color="success.main" softBg="success.light" />
        </Grid>
        <Grid item xs={12} sm={4}>
          <StatCard label="Belum Selesai" value={stats.pending} icon={<PendingIcon fontSize="small" />} color="warning.main" softBg="warning.light" />
        </Grid>
      </Grid>

      <Grid container spacing={2.5}>
        {/* Left: Add & Filters */}
        <Grid item xs={12} md={4}>
          <Card sx={{ mb: 2 }}>
            <CardContent sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                Tambah Tugas Baharu
              </Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="Contoh: Semak laporan - Ali"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && addTask()}
              />
              {companies.length > 0 && (
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Syarikat (Pilihan)"
                  value={selectedCompanyId}
                  onChange={(e) => setSelectedCompanyId(e.target.value)}
                >
                  <MenuItem value="">Tiada Syarikat</MenuItem>
                  {companies.map((company) => (
                    <MenuItem key={company.id} value={company.id}>{company.name}</MenuItem>
                  ))}
                </TextField>
              )}
              <Button
                variant="contained"
                fullWidth
                onClick={addTask}
                startIcon={<AddIcon />}
              >
                Tambah Tugas
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardContent sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                Tapis & Carian
              </Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="Cari tugas atau orang..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" sx={{ color: "text.secondary" }} />
                    </InputAdornment>
                  ),
                }}
              />
              <Box sx={{ display: "flex", gap: 0.75, flexWrap: "wrap" }}>
                {FILTERS.map((f) => (
                  <Chip
                    key={f.value}
                    label={f.label}
                    onClick={() => setFilter(f.value)}
                    color={filter === f.value ? "primary" : "default"}
                    variant={filter === f.value ? "filled" : "outlined"}
                    sx={{ fontWeight: 600 }}
                  />
                ))}
              </Box>
              {companies.length > 0 && (
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Tapis Syarikat"
                  value={filterCompanyId}
                  onChange={(e) => setFilterCompanyId(e.target.value)}
                >
                  <MenuItem value="">Semua Syarikat</MenuItem>
                  {companies.map((company) => (
                    <MenuItem key={company.id} value={company.id}>{company.name}</MenuItem>
                  ))}
                </TextField>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Right: Task List */}
        <Grid item xs={12} md={8}>
          {error && (
            <Alert severity="warning" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Box sx={{ display: "flex", flexDirection: "column", gap: 1.25 }}>
          {filteredTasks.map((task) => (
            <Paper
              key={task.id}
              variant="outlined"
              sx={{
                p: 1.75,
                display: "flex",
                alignItems: "flex-start",
                gap: 1.5,
                bgcolor: task.completed ? "action.hover" : "background.paper",
              }}
            >
              <Checkbox
                checked={!!task.completed}
                onChange={() => toggleTask(task.id)}
                size="small"
                sx={{ p: 0.25, mt: "2px" }}
              />

              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography sx={{
                  fontSize: 14, fontWeight: 500,
                  color: task.completed ? "text.disabled" : "text.primary",
                  lineHeight: 1.4,
                  textDecoration: task.completed ? "line-through" : "none",
                  mb: task.assignee ? 0.75 : 0,
                }}>
                  {task.text}
                </Typography>
                <Box sx={{ display: "flex", gap: 0.75, flexWrap: "wrap", alignItems: "center" }}>
                  {task.assignee && (
                    <Chip
                      label={task.assignee}
                      size="small"
                      sx={{
                        height: 22, fontSize: 11, fontWeight: 600,
                        color: "primary.dark", bgcolor: "#EBF7F3",
                      }}
                    />
                  )}
                  <TextField
                    select
                    size="small"
                    value={task.companyId || ""}
                    onChange={(e) => updateTaskCompany(task.id, e.target.value)}
                    sx={{ minWidth: 130, maxWidth: 170, "& .MuiSelect-select": { py: 0.5, fontSize: 11 } }}
                  >
                    <MenuItem value="" sx={{ fontSize: 11 }}>Tiada Syarikat</MenuItem>
                    {companies.map((company) => (
                      <MenuItem key={company.id} value={company.id} sx={{ fontSize: 11 }}>{company.name}</MenuItem>
                    ))}
                  </TextField>
                </Box>
              </Box>

              <IconButton
                size="small"
                onClick={() => deleteTask(task.id)}
                sx={{ color: "error.light", p: 0.5 }}
              >
                <DeleteIcon fontSize="small" />
              </IconButton>
            </Paper>
          ))}
          </Box>

          {filteredTasks.length === 0 && (
            <EmptyState
              icon={<AllIcon />}
              title="Tiada tugas dijumpai"
              description="Tambah tugas baharu atau ubah penapis carian."
            />
          )}
        </Grid>
      </Grid>
    </Box>
  );
}

export default TodoList;
