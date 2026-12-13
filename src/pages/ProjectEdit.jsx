import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Grid,
  IconButton,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import {
  CloudUpload as UploadIcon,
  DeleteOutline as DeleteIcon,
} from "@mui/icons-material";
import { projectAPI } from "../api/project";
import { uploadMultipleToCloudinary } from "../utils/cloudinary";
import { PageHeader } from "../components/ui";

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

function ImageThumb({ src, onRemove }) {
  return (
    <Box sx={{ position: "relative", borderRadius: 1, overflow: "hidden", aspectRatio: "16/9" }}>
      <Box
        component="img"
        src={src}
        alt=""
        sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
      />
      <IconButton
        onClick={onRemove}
        size="small"
        sx={{
          position: "absolute", top: 6, right: 6,
          bgcolor: "rgba(0,0,0,0.55)", color: "#fff",
          "&:hover": { bgcolor: "error.main" },
        }}
      >
        <DeleteIcon fontSize="small" />
      </IconButton>
    </Box>
  );
}

function ProjectEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    id: "", name: "", type: "pejabat", status: "active",
    address: "", city: "", negri: "", negara: "Malaysia",
    syarikat: "", latitude: "", longitude: "", description: "",
    image_urls: [], phone: "", manager: "", stock: 0, orders: 0,
  });

  const [newImages, setNewImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);

  useEffect(() => {
    if (id) fetchProject();
  }, [id]);

  const fetchProject = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const data = await projectAPI.getProjectById(id, token);
      if (data.success) {
        setProject(data.data);
        setFormData({
          id: data.data.id,
          name: data.data.name,
          type: data.data.type,
          status: data.data.status,
          address: data.data.address || "",
          city: data.data.city || "",
          negri: data.data.negri || "",
          negara: data.data.negara || "Malaysia",
          syarikat: data.data.syarikat || "",
          latitude: data.data.latitude || "",
          longitude: data.data.longitude || "",
          description: data.data.description || "",
          image_urls: data.data.image_urls || [],
          phone: data.data.phone || "",
          manager: data.data.manager || "",
          stock: data.data.stock || 0,
          orders: data.data.orders || 0,
        });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    setNewImages([...newImages, ...files]);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => setImagePreviews(prev => [...prev, reader.result]);
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  };

  const removeNewImage = (index) => {
    setNewImages(newImages.filter((_, i) => i !== index));
    setImagePreviews(imagePreviews.filter((_, i) => i !== index));
  };

  const removeExistingImage = (index) => {
    setFormData({ ...formData, image_urls: formData.image_urls.filter((_, i) => i !== index) });
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      let uploadedUrls = [];

      if (newImages.length > 0) {
        try {
          const uploadResults = await uploadMultipleToCloudinary(newImages, 'projects', 'customer');
          uploadedUrls = uploadResults.map(result => result.url);
        } catch (uploadErr) {
          alert('Gagal memuat naik gambar. Sila cuba lagi.');
          return;
        }
      }

      const updatedFormData = {
        ...formData,
        image_urls: [...formData.image_urls, ...uploadedUrls],
      };

      const token = localStorage.getItem('token');
      const data = await projectAPI.updateProject(id, updatedFormData, token);
      if (data.success) {
        alert('Projek berjaya dikemaskini!');
        navigate('/projects');
      }
    } catch (err) {
      alert('Gagal menyimpan projek');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Adakah anda pasti mahu memadam projek ini?')) return;
    try {
      const token = localStorage.getItem('token');
      const data = await projectAPI.deleteProject(id, token);
      if (data.success) {
        alert('Projek berjaya dipadam!');
        navigate('/projects');
      }
    } catch (err) {
      alert('Gagal memadam projek');
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box>
        <PageHeader title="Edit Projek" backTo="/projects" />
        <Alert severity="error">Ralat: {error}</Alert>
      </Box>
    );
  }

  const set = (field) => (e) => setFormData({ ...formData, [field]: e.target.value });
  const typeLabel = TYPE_OPTIONS.find(t => t.value === formData.type)?.label || formData.type;

  return (
    <Box>
      <PageHeader
        title="Edit Projek"
        subtitle={`${formData.name} · ${typeLabel}`}
        backTo="/projects"
        actions={
          <>
            <Button variant="outlined" color="error" onClick={handleDelete}>Padam</Button>
            <Button variant="contained" onClick={handleSave} disabled={saving}>
              {saving ? 'Menyimpan…' : 'Simpan'}
            </Button>
          </>
        }
      />

      <Grid container spacing={3}>
        {/* Left Column - Form */}
        <Grid item xs={12} md={7}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2.5 }}>Maklumat Projek</Typography>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField fullWidth label="ID Projek" value={formData.id} disabled />
                </Grid>
                <Grid item xs={12}>
                  <TextField fullWidth required label="Nama Projek" value={formData.name} onChange={set("name")} />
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
                  <TextField fullWidth label="Alamat" value={formData.address} onChange={set("address")} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth label="Bandar" value={formData.city} onChange={set("city")} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth label="Negeri" value={formData.negri} onChange={set("negri")} />
                </Grid>
                <Grid item xs={12}>
                  <TextField select fullWidth label="Negara" value={formData.negara} onChange={set("negara")}>
                    {NEGARA_OPTIONS.map(n => <MenuItem key={n} value={n}>{n}</MenuItem>)}
                  </TextField>
                </Grid>
                <Grid item xs={12}>
                  <TextField fullWidth label="Syarikat" value={formData.syarikat} onChange={set("syarikat")} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth type="number" label="Latitude" value={formData.latitude}
                    onChange={set("latitude")} inputProps={{ step: "any" }} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth type="number" label="Longitude" value={formData.longitude}
                    onChange={set("longitude")} inputProps={{ step: "any" }} />
                </Grid>
                <Grid item xs={12}>
                  <TextField fullWidth multiline minRows={4} label="Penerangan" value={formData.description} onChange={set("description")} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth label="Telefon" value={formData.phone} onChange={set("phone")} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth label="Pengurus" value={formData.manager} onChange={set("manager")} />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Right Column - Images */}
        <Grid item xs={12} md={5}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2.5 }}>Gambar</Typography>

              <input
                type="file" id="image-upload" multiple accept="image/*"
                style={{ display: "none" }} onChange={handleImageUpload}
              />
              <Box
                component="label" htmlFor="image-upload"
                sx={{
                  display: "block", p: 3, mb: 2.5,
                  border: "2px dashed", borderColor: "divider",
                  borderRadius: 1, bgcolor: "background.default",
                  textAlign: "center", cursor: "pointer",
                  "&:hover": { bgcolor: "action.hover" },
                }}
              >
                <UploadIcon sx={{ fontSize: 32, color: "text.secondary", mb: 0.5 }} />
                <Typography variant="body2" sx={{ fontWeight: 600 }}>Tambah Gambar</Typography>
                <Typography variant="caption" color="text.secondary">
                  Klik untuk pilih gambar (multi-upload)
                </Typography>
              </Box>

              {formData.image_urls.length > 0 && (
                <Box sx={{ mb: 2.5 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                    Gambar Sedia Ada ({formData.image_urls.length})
                  </Typography>
                  <Grid container spacing={1.5}>
                    {formData.image_urls.map((url, index) => (
                      <Grid item xs={6} key={index}>
                        <ImageThumb src={url} onRemove={() => removeExistingImage(index)} />
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              )}

              {imagePreviews.length > 0 && (
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                    Gambar Baru ({imagePreviews.length})
                  </Typography>
                  <Grid container spacing={1.5}>
                    {imagePreviews.map((preview, index) => (
                      <Grid item xs={6} key={index}>
                        <ImageThumb src={preview} onRemove={() => removeNewImage(index)} />
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              )}

              {formData.image_urls.length === 0 && imagePreviews.length === 0 && (
                <Box sx={{ textAlign: "center", py: 5, color: "text.secondary" }}>
                  <Typography variant="body2">Tiada gambar</Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

export default ProjectEdit;
