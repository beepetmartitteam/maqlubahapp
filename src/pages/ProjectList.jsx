import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  CardMedia,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import {
  Add as AddIcon,
  FolderSpecial as ProjectIcon,
  CheckCircleOutline as ActiveIcon,
  PendingActions as PendingIcon,
  TaskAlt as DoneIcon,
} from "@mui/icons-material";
import { projectAPI } from "../api/project";
import { PageHeader, StatCard } from "../components/ui";

const TYPE_OPTIONS = [
  { value: "pejabat", label: "Pejabat" },
  { value: "tanah", label: "Tanah" },
  { value: "premis", label: "Premis" },
  { value: "kilang", label: "Kilang" },
  { value: "gudang", label: "Gudang" },
  { value: "kedai", label: "Kedai" },
  { value: "lain-lain", label: "Lain-lain" },
];

const STATUS_OPTIONS = [
  { value: "active", label: "Aktif" },
  { value: "inactive", label: "Tidak Aktif" },
  { value: "pending", label: "Pending" },
  { value: "completed", label: "Selesai" },
];

const NEGARA_OPTIONS = ["Malaysia", "Thailand", "Indonesia", "Mesir", "Arab Saudi", "Eropa"];

const emptyForm = () => ({
  id: "",
  name: "",
  type: "pejabat",
  status: "active",
  address: "",
  city: "",
  negri: "",
  negara: "Malaysia",
  syarikat: "",
  latitude: "",
  longitude: "",
  description: "",
  image_urls: [],
  phone: "",
  manager: "",
  stock: 0,
  orders: 0,
});

const statusChipColor = { active: "success", inactive: "default", pending: "warning", completed: "info" };

function ProjectFormFields({ formData, setFormData, isEdit }) {
  const set = (field) => (e) =>
    setFormData({ ...formData, [field]: e.target.value });

  return (
    <Grid container spacing={2}>
      <Grid item xs={12}>
        <TextField fullWidth label="ID Projek" value={formData.id}
          onChange={set("id")} disabled={isEdit}
          placeholder="contoh: proj-001" />
      </Grid>
      <Grid item xs={12}>
        <TextField fullWidth required label="Nama Projek" value={formData.name}
          onChange={set("name")} placeholder="Nama projek" />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField select fullWidth label="Jenis" value={formData.type} onChange={set("type")}>
          {TYPE_OPTIONS.map(o => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
        </TextField>
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField select fullWidth label="Status" value={formData.status} onChange={set("status")}>
          {STATUS_OPTIONS.map(o => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
        </TextField>
      </Grid>
      <Grid item xs={12}>
        <TextField fullWidth label="Alamat" value={formData.address}
          onChange={set("address")} placeholder="Alamat lengkap" />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField fullWidth label="Bandar" value={formData.city}
          onChange={set("city")} placeholder="Bandar" />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField fullWidth label="Negeri" value={formData.negri}
          onChange={set("negri")} placeholder="Negeri" />
      </Grid>
      <Grid item xs={12}>
        <TextField select fullWidth label="Negara" value={formData.negara} onChange={set("negara")}>
          {NEGARA_OPTIONS.map(n => <MenuItem key={n} value={n}>{n}</MenuItem>)}
        </TextField>
      </Grid>
      <Grid item xs={12}>
        <TextField fullWidth label="Syarikat" value={formData.syarikat}
          onChange={set("syarikat")} placeholder="Nama syarikat" />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField fullWidth type="number" label="Latitude" value={formData.latitude}
          onChange={set("latitude")} inputProps={{ step: "any" }} placeholder="Latitude" />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField fullWidth type="number" label="Longitude" value={formData.longitude}
          onChange={set("longitude")} inputProps={{ step: "any" }} placeholder="Longitude" />
      </Grid>
      <Grid item xs={12}>
        <TextField fullWidth multiline minRows={2} label="Penerangan" value={formData.description}
          onChange={set("description")} placeholder="Penerangan projek" />
      </Grid>
      <Grid item xs={12}>
        <TextField fullWidth label="URL Gambar (pisahkan dengan koma)"
          value={(formData.image_urls ?? []).join(", ")}
          onChange={(e) => setFormData({ ...formData, image_urls: e.target.value.split(",").map(url => url.trim()) })}
          placeholder="https://example.com/image1.jpg, https://example.com/image2.jpg" />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField fullWidth label="Telefon" value={formData.phone}
          onChange={set("phone")} placeholder="+60 12-345 6789" />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField fullWidth label="Pengurus" value={formData.manager}
          onChange={set("manager")} placeholder="Nama pengurus" />
      </Grid>
      {isEdit && (
        <>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth type="number" label="Stok" value={formData.stock}
              onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) || 0 })} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth type="number" label="Pesanan" value={formData.orders}
              onChange={(e) => setFormData({ ...formData, orders: parseInt(e.target.value) || 0 })} />
          </Grid>
        </>
      )}
    </Grid>
  );
}

function ProjectList() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState(null);

  const [filterType, setFilterType] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [formData, setFormData] = useState(emptyForm());

  useEffect(() => {
    fetchProjects();
    fetchStats();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const data = await projectAPI.getProjects(token, {});
      if (data.success) setProjects(data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredProjects = projects.filter(project => {
    if (filterType && project.type !== filterType) return false;
    if (filterStatus && project.status !== filterStatus) return false;
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      return (
        project.name?.toLowerCase().includes(searchLower) ||
        project.address?.toLowerCase().includes(searchLower) ||
        project.city?.toLowerCase().includes(searchLower) ||
        project.negri?.toLowerCase().includes(searchLower) ||
        project.syarikat?.toLowerCase().includes(searchLower)
      );
    }
    return true;
  });

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const data = await projectAPI.getProjectStats(token);
      if (data.success) setStats(data.data);
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  const handleAddProject = async () => {
    try {
      const token = localStorage.getItem('token');
      const data = await projectAPI.createProject(token, formData);
      if (data.success) {
        setProjects([...projects, data.data]);
        setShowAddModal(false);
        resetForm();
        fetchStats();
      }
    } catch (err) {
      alert('Gagal menambah projek');
    }
  };

  const handleUpdateProject = async () => {
    try {
      const token = localStorage.getItem('token');
      const data = await projectAPI.updateProject(selectedProject.id, formData, token);
      if (data.success) {
        setProjects(projects.map(p => p.id === selectedProject.id ? data.data : p));
        setShowEditModal(false);
        setSelectedProject(null);
        resetForm();
      }
    } catch (err) {
      alert('Gagal mengemaskini projek');
    }
  };

  const handleDeleteProject = async (projectId) => {
    if (!window.confirm('Adakah anda pasti mahu memadam projek ini?')) return;
    try {
      const token = localStorage.getItem('token');
      const data = await projectAPI.deleteProject(projectId, token);
      if (data.success) {
        setProjects(projects.filter(p => p.id !== projectId));
        fetchStats();
      }
    } catch (err) {
      alert('Gagal memadam projek');
    }
  };

  const openEditModal = (project) => {
    setSelectedProject(project);
    setFormData({
      id: project.id,
      name: project.name,
      type: project.type,
      status: project.status,
      address: project.address || "",
      city: project.city || "",
      negri: project.negri || "",
      negara: project.negara || "Malaysia",
      syarikat: project.syarikat || "",
      latitude: project.latitude || "",
      longitude: project.longitude || "",
      description: project.description || "",
      image_urls: project.image_urls || [],
      phone: project.phone || "",
      manager: project.manager || "",
      stock: project.stock || 0,
      orders: project.orders || 0,
    });
    setShowEditModal(true);
  };

  const resetForm = () => setFormData(emptyForm());

  const resetFilters = () => {
    setFilterType(""); setFilterStatus(""); setSearchTerm(""); fetchProjects();
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <PageHeader
        title="Projek"
        subtitle="Urus aset, premis, stok dan status semua projek"
        actions={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => { resetForm(); setShowAddModal(true); }}
          >
            Tambah Projek
          </Button>
        }
      />

      {stats && (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={6} sm={3}>
            <StatCard label="Jumlah Projek" value={stats.total} icon={<ProjectIcon fontSize="small" />} />
          </Grid>
          <Grid item xs={6} sm={3}>
            <StatCard label="Aktif" value={stats.active} icon={<ActiveIcon fontSize="small" />} color="success.main" softBg="success.light" />
          </Grid>
          <Grid item xs={6} sm={3}>
            <StatCard label="Pending" value={stats.pending} icon={<PendingIcon fontSize="small" />} color="warning.main" softBg="warning.light" />
          </Grid>
          <Grid item xs={6} sm={3}>
            <StatCard label="Selesai" value={stats.completed} icon={<DoneIcon fontSize="small" />} color="info.main" softBg="info.light" />
          </Grid>
        </Grid>
      )}

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", alignItems: "center", "&:last-child": { pb: 2 } }}>
          <TextField
            size="small" placeholder="Cari projek..."
            value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
            sx={{ flex: 1, minWidth: 200 }}
          />
          <TextField select size="small" label="Jenis" value={filterType}
            onChange={(e) => setFilterType(e.target.value)} sx={{ minWidth: 140 }}>
            <MenuItem value="">Semua Jenis</MenuItem>
            {TYPE_OPTIONS.map(o => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
          </TextField>
          <TextField select size="small" label="Status" value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)} sx={{ minWidth: 140 }}>
            <MenuItem value="">Semua Status</MenuItem>
            {STATUS_OPTIONS.map(o => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
          </TextField>
          <Button variant="outlined" size="small" onClick={resetFilters}>Reset</Button>
        </CardContent>
      </Card>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {/* Projects Grid */}
      <Grid container spacing={2.5}>
        {filteredProjects.map((project) => (
          <Grid item xs={12} sm={6} lg={4} key={project.id}>
            <Card sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
              <CardActionArea onClick={() => navigate(`/projects/${project.id}/edit`)} sx={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "stretch" }}>
                {project.image_urls?.length > 0 && (
                  <CardMedia
                    component="img"
                    height="180"
                    image={project.image_urls[0]}
                    alt={project.name}
                    sx={{ objectFit: "cover" }}
                  />
                )}
                <CardContent sx={{ flex: 1 }}>
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 1 }}>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600, color: "primary.dark" }} noWrap>
                        {project.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {[project.address, project.city, project.negri].filter(Boolean).join(", ")}
                      </Typography>
                    </Box>
                    <Chip
                      label={(project.status || "").toUpperCase()}
                      color={statusChipColor[project.status] || "default"}
                      size="small"
                      sx={{ fontWeight: 600, fontSize: 11 }}
                    />
                  </Box>
                  <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                    <Chip
                      label={TYPE_OPTIONS.find(t => t.value === project.type)?.label || project.type}
                      size="small" color="primary" variant="outlined"
                    />
                    {project.syarikat && (
                      <Chip label={project.syarikat} size="small" variant="outlined" />
                    )}
                  </Box>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>

      {projects.length === 0 && !loading && (
        <Box sx={{ textAlign: "center", py: 8, color: "text.secondary" }}>
          <Typography variant="h6" sx={{ mb: 1 }}>Tiada projek dijumpai</Typography>
          <Typography variant="body2">Mula dengan menambah projek baru</Typography>
        </Box>
      )}

      {/* Add Modal */}
      <Dialog open={showAddModal} onClose={() => { setShowAddModal(false); resetForm(); }} maxWidth="sm" fullWidth scroll="paper">
        <DialogTitle>Tambah Projek Baru</DialogTitle>
        <DialogContent>
          <ProjectFormFields formData={formData} setFormData={setFormData} isEdit={false} />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => { setShowAddModal(false); resetForm(); }}>Batal</Button>
          <Button variant="contained" onClick={handleAddProject}>Simpan</Button>
        </DialogActions>
      </Dialog>

      {/* Edit Modal */}
      <Dialog open={showEditModal && !!selectedProject} onClose={() => { setShowEditModal(false); setSelectedProject(null); resetForm(); }} maxWidth="sm" fullWidth scroll="paper">
        <DialogTitle>Edit Projek</DialogTitle>
        <DialogContent>
          <ProjectFormFields formData={formData} setFormData={setFormData} isEdit={true} />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => { setShowEditModal(false); setSelectedProject(null); resetForm(); }}>Batal</Button>
          <Button color="error" variant="outlined" onClick={() => handleDeleteProject(selectedProject.id)}>
            Padam
          </Button>
          <Button variant="contained" onClick={handleUpdateProject}>Kemaskini</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default ProjectList;
