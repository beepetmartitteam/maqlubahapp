import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  IconButton,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import {
  Add as AddIcon,
  DeleteOutline as DeleteIcon,
} from "@mui/icons-material";
import { memberAPI } from "../api/member";
import { PageHeader } from "../components/ui";

const emptyForm = () => ({
  husbandName: "",
  age: "",
  phone: "",
  homeAddress: "",
  district: "",
  state: "",
  wives: [],
  marriedChildren: 0,
  unmarriedChildren: 0,
  currentJob: "",
  companyName: "",
  status: "active",
});

const MALAYSIA_STATE_OPTIONS = [
  "PERLIS", "KEDAH", "P. PINANG", "PERAK", "SELANGOR", "WP KL / PJ", "WP LABUAN",
  "NEGERI SEMBILAN", "MELAKA", "JOHOR", "PAHANG", "TERENGGANU", "KELANTAN", "SABAH", "SARAWAK",
];

function MemberAddPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async () => {
    if (!form.husbandName.trim() || !form.phone.trim()) {
      setError("Nama suami dan no. telefon wajib diisi.");
      return;
    }
    setError(null);
    setSaving(true);
    try {
      const wivesNormalized = (form.wives ?? [])
        .map((s) => String(s).trim())
        .filter(Boolean);
      const memberData = {
        ...form,
        age: parseInt(form.age, 10) || 0,
        marriedChildren: parseInt(form.marriedChildren, 10) || 0,
        unmarriedChildren: parseInt(form.unmarriedChildren, 10) || 0,
        wives: wivesNormalized,
        struggleUnderstanding: "",
        familySituation: "",
        welfareStatus: "",
        fivePActivities: [],
        complianceLevel: "",
        struggleAssessment: 3,
        familyManagementAssessment: 3,
        welfareAssessment: 3,
        fivePAssessment: 3,
        complianceAssessment: 3,
        summary: "",
      };

      const token = localStorage.getItem("token");
      const response = await memberAPI.createMember(token, memberData);

      if (response.success) {
        const newId = response.memberId ?? response.data?.id;
        if (newId != null) {
          navigate(`/member-detail/${newId}`);
        } else {
          navigate("/members");
        }
      } else {
        setError(response.error || "Gagal mendaftar ahli");
      }
    } catch (err) {
      console.error("Error adding member:", err);
      setError("Gagal mendaftar ahli");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box sx={{ maxWidth: 860, mx: "auto" }}>
      <PageHeader
        title="Daftar Ahli Baharu"
        subtitle="Isi maklumat asas profil ahli"
        backTo="/members"
      />

      <Box>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Card>
          <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth required label="Nama suami" value={form.husbandName}
                  onChange={set("husbandName")} placeholder="Masukkan nama penuh" />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth type="number" label="Umur" value={form.age}
                  onChange={set("age")} placeholder="Umur (tahun)" inputProps={{ min: 0 }} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth required type="tel" label="No. telefon" value={form.phone}
                  onChange={set("phone")} placeholder="Contoh: +60123456789" />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Daerah" value={form.district}
                  onChange={set("district")} placeholder="Masukkan daerah" />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="Alamat rumah" value={form.homeAddress}
                  onChange={set("homeAddress")} placeholder="Alamat penuh" />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField select fullWidth label="Negeri" value={form.state} onChange={set("state")}>
                  <MenuItem value="">— Pilih negeri —</MenuItem>
                  {MALAYSIA_STATE_OPTIONS.map((negeri) => (
                    <MenuItem key={negeri} value={negeri}>{negeri}</MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Pekerjaan sekarang" value={form.currentJob}
                  onChange={set("currentJob")} placeholder="Jawatan atau pekerjaan" />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="Nama syarikat perniagaan / enterprise"
                  value={form.companyName} onChange={set("companyName")}
                  placeholder="Nama syarikat atau perniagaan" />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth type="number" label="Bil. anak (sudah berkahwin)"
                  value={form.marriedChildren} onChange={set("marriedChildren")}
                  placeholder="0" inputProps={{ min: 0 }} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth type="number" label="Bil. anak (belum berkahwin)"
                  value={form.unmarriedChildren} onChange={set("unmarriedChildren")}
                  placeholder="0" inputProps={{ min: 0 }} />
              </Grid>

              {/* Wives */}
              <Grid item xs={12}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>Nama isteri</Typography>
                  <Button
                    size="small" variant="outlined" startIcon={<AddIcon />}
                    onClick={() => setForm({ ...form, wives: [...(form.wives ?? []), ""] })}
                  >
                    Tambah isteri
                  </Button>
                </Box>

                {(form.wives ?? []).length > 0 ? (
                  <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                    {form.wives.map((wife, index) => (
                      <Box key={index} sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                        <TextField
                          fullWidth size="small"
                          value={wife}
                          onChange={(e) => {
                            const wives = [...(form.wives ?? [])];
                            wives[index] = e.target.value;
                            setForm({ ...form, wives });
                          }}
                          placeholder={`Nama isteri ${index + 1}`}
                        />
                        <IconButton
                          color="error" size="small"
                          onClick={() => setForm({ ...form, wives: form.wives.filter((_, i) => i !== index) })}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    ))}
                  </Box>
                ) : (
                  <Box sx={{
                    p: 2, bgcolor: "background.default", borderRadius: 1,
                    border: "1px dashed", borderColor: "divider",
                    textAlign: "center", color: "text.secondary", fontSize: 13,
                  }}>
                    Tiada rekod isteri. Klik "+ Tambah isteri" untuk mengisi.
                  </Box>
                )}
              </Grid>
            </Grid>

            <Box sx={{ display: "flex", gap: 1.5, justifyContent: "flex-end", mt: 3, flexWrap: "wrap" }}>
              <Button variant="outlined" onClick={() => navigate("/members")}>
                Batal
              </Button>
              <Button variant="contained" onClick={handleSubmit} disabled={saving}>
                {saving ? "Menyimpan…" : "Daftar ahli"}
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}

export default MemberAddPage;
