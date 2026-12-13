import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  IconButton,
  MenuItem,
  Tab,
  Tabs,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  Add as AddIcon,
  DeleteOutline as DeleteIcon,
} from "@mui/icons-material";
import { memberAPI } from "../api/member";
import { PageHeader } from "../components/ui";

const SAMPLE_MEMBERS = [
  {
    id: 1,
    husbandName: "Ahmad bin Ismail",
    age: 45,
    phone: "+60123456789",
    homeAddress: "No. 123, Jalan Merdeka, Taman Perdana",
    district: "Klang",
    state: "Selangor",
    wives: ["Aishah binti Omar", "Fatimah binti Ali"],
    marriedChildren: 3,
    unmarriedChildren: 2,
    currentJob: "Business Owner",
    companyName: "Ahmad Enterprise Sdn Bhd",
    struggleUnderstanding: "Still searching for truth, believes struggle continues. Actively seeking knowledge.",
    familySituation: "Children in local schools, working on self-improvement.",
    welfareStatus: "House in good condition, some debts from previous operations.",
    fivePActivities: ["Business", "Agriculture"],
    complianceLevel: "Good understanding of fatwa compliance, working on implementing better practices.",
    struggleAssessment: 4,
    familyManagementAssessment: 3,
    welfareAssessment: 3,
    fivePAssessment: 4,
    complianceAssessment: 3,
    summary: "Active member with good business background, working on family welfare improvement.",
    status: "active",
    joinDate: "2020-01-15",
    lastUpdated: "2024-05-10",
  },
  {
    id: 2,
    husbandName: "Mohammad bin Hassan",
    age: 38,
    phone: "+60123456790",
    homeAddress: "No. 456, Jalan Raya, Kampung Baru",
    district: "Kuala Lumpur",
    state: "Wilayah Persekutuan",
    wives: ["Norhayati binti Ahmad"],
    marriedChildren: 1,
    unmarriedChildren: 3,
    currentJob: "Farmer",
    companyName: "Kampung Farm Enterprise",
    struggleUnderstanding: "Strong belief in continuing the struggle. Fully committed.",
    familySituation: "Children in primary and secondary school, family-oriented.",
    welfareStatus: "Moderate living conditions, minimal debt.",
    fivePActivities: ["Agriculture", "Livestock"],
    complianceLevel: "High compliance with religious guidelines.",
    struggleAssessment: 5,
    familyManagementAssessment: 4,
    welfareAssessment: 3,
    fivePAssessment: 5,
    complianceAssessment: 5,
    summary: "Dedicated farmer with strong religious commitment, good family management.",
    status: "active",
    joinDate: "2019-06-20",
    lastUpdated: "2024-05-08",
  },
];

const MALAYSIA_STATE_OPTIONS = [
  "PERLIS","KEDAH","P. PINANG","PERAK","SELANGOR","WP KL / PJ","WP LABUAN",
  "NEGERI SEMBILAN","MELAKA","JOHOR","PAHANG","TERENGGANU","KELANTAN","SABAH","SARAWAK",
];

const scoreColor = (theme, s) =>
  s >= 4 ? theme.palette.success.main : s >= 3 ? theme.palette.warning.main : theme.palette.error.main;
const scoreBg = (theme, s) =>
  s >= 4 ? theme.palette.success.light : s >= 3 ? theme.palette.warning.light : theme.palette.error.light;
const scoreLabel = (s) => ["","Lemah","Kurang","Sederhana","Baik","Terbaik"][s] ?? "—";
const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString("ms-MY", { day:"numeric", month:"short", year:"numeric" }) : "—";
const statusMs = (s) => ({ active:"Aktif", inactive:"Tidak aktif", pending:"Menunggu" }[s] ?? s ?? "—");
const statusColor = (s) => ({ active:"success", inactive:"error", pending:"warning" }[s] || "default");

const ScoreRing = ({ score }) => {
  const theme = useTheme();
  const r = 22, circ = 2 * Math.PI * r;
  const pct = (score / 5) * circ;
  const col = scoreColor(theme, score);
  return (
    <svg width="64" height="64" style={{ flexShrink: 0 }}>
      <circle cx="32" cy="32" r={r} fill="none" stroke={theme.palette.divider} strokeWidth="4"/>
      <circle cx="32" cy="32" r={r} fill="none" stroke={col} strokeWidth="4"
        strokeDasharray={`${pct} ${circ}`} strokeLinecap="round"
        transform="rotate(-90 32 32)" style={{ transition:"stroke-dasharray .4s ease" }}/>
      <text x="32" y="37" textAnchor="middle" fontSize="14" fontWeight="700" fill={col}>{score}</text>
    </svg>
  );
};

const Field = ({ label, children }) => (
  <Box>
    <Typography sx={{
      fontSize: 11, fontWeight: 600, color: "text.secondary",
      letterSpacing: "0.06em", textTransform: "uppercase", mb: 0.75,
    }}>{label}</Typography>
    <Typography sx={{ fontSize: 14, color: "text.primary", lineHeight: 1.5 }}>
      {children || "—"}
    </Typography>
  </Box>
);

const ScoreCard = ({ label, score, editMode, onChange }) => {
  const theme = useTheme();
  return (
    <Card>
      <CardContent sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.4 }}>{label}</Typography>
        {editMode ? (
          <Box>
            <ToggleButtonGroup
              exclusive
              size="small"
              value={score}
              onChange={(e, v) => v && onChange(v)}
              sx={{ flexWrap: "wrap", gap: 0.5 }}
            >
              {[1,2,3,4,5].map(n => (
                <ToggleButton key={n} value={n} sx={{
                  width: 36, height: 36, borderRadius: "50% !important",
                  border: "1px solid", borderColor: "divider", p: 0,
                  color: "text.secondary", fontWeight: 600, fontSize: 13,
                  "&.Mui-selected": {
                    bgcolor: scoreColor(theme, n),
                    color: "#fff",
                    "&:hover": { bgcolor: scoreColor(theme, n) },
                  },
                }}>{n}</ToggleButton>
              ))}
            </ToggleButtonGroup>
            <Typography sx={{ textAlign: "center", fontSize: 12, color: scoreColor(theme, score), fontWeight: 600, mt: 0.75 }}>
              {scoreLabel(score)}
            </Typography>
          </Box>
        ) : (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.75 }}>
            <ScoreRing score={score} />
            <Box>
              <Typography sx={{ fontSize: 22, fontWeight: 700, color: scoreColor(theme, score) }}>
                {score}<Box component="span" sx={{ fontSize: 14, color: "text.secondary", fontWeight: 400 }}>/5</Box>
              </Typography>
              <Typography sx={{ fontSize: 12, color: scoreColor(theme, score), fontWeight: 600, mt: "2px" }}>
                {scoreLabel(score)}
              </Typography>
            </Box>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

const SectionTitle = ({ children, sx }) => (
  <Typography sx={{
    fontSize: 13, fontWeight: 700, color: "text.secondary",
    textTransform: "uppercase", letterSpacing: "0.07em", mb: 2.5,
    ...sx,
  }}>{children}</Typography>
);

const EmptyState = ({ text }) => (
  <Box sx={{
    p: 2.5, bgcolor: "background.default", borderRadius: 1,
    border: "1.5px dashed", borderColor: "divider",
    textAlign: "center", fontSize: 13, color: "text.secondary",
  }}>{text}</Box>
);

function MemberDetail() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const { id } = useParams();
  const navigate = useNavigate();
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchMember(); }, [id]);

  const fetchMember = async () => {
    try {
      setLoading(true); setError(null);
      const token = localStorage.getItem("token");
      const response = await memberAPI.getMemberById(id, token);
      if (response.success) { setMember(response.data); }
      else {
        const found = SAMPLE_MEMBERS.find(m => m.id === parseInt(id));
        found ? setMember(found) : setError("Ahli tidak dijumpai");
      }
    } catch {
      const found = SAMPLE_MEMBERS.find(m => m.id === parseInt(id));
      found ? setMember(found) : setError("Ahli tidak dijumpai");
    } finally { setLoading(false); }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const token = localStorage.getItem("token");
      const payload = {
        ...member,
        wives: (member.wives ?? []).map(s => String(s).trim()).filter(Boolean),
        fivePActivities: (member.fivePActivities ?? []).map(s => String(s).trim()).filter(Boolean),
        age: parseInt(member.age, 10) || 0,
        marriedChildren: parseInt(member.marriedChildren, 10) || 0,
        unmarriedChildren: parseInt(member.unmarriedChildren, 10) || 0,
      };
      const response = await memberAPI.updateMember(id, payload, token);
      if (response.success) {
        setMember(response.data || { ...member, ...payload, lastUpdated: new Date().toISOString().split("T")[0] });
        setEditMode(false);
      } else { setError(response.error || "Gagal menyimpan"); }
    } catch { setError("Gagal menyimpan"); }
    finally { setSaving(false); }
  };

  const avgScore = member
    ? Math.round((member.struggleAssessment + member.familyManagementAssessment + member.welfareAssessment + member.fivePAssessment + member.complianceAssessment) / 5)
    : 0;

  if (loading) {
    return (
      <Box sx={{ py: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Box sx={{ textAlign: "center" }}>
          <CircularProgress sx={{ mb: 2 }} />
          <Typography color="text.secondary">Memuatkan data ahli…</Typography>
        </Box>
      </Box>
    );
  }

  if (error || !member) {
    return (
      <Box sx={{ py: 8, textAlign: "center" }}>
        <Alert severity="error" sx={{ mb: 2, justifyContent: "center", maxWidth: 460, mx: "auto" }}>
          {error || "Ahli tidak dijumpai"}
        </Alert>
        <Button variant="contained" onClick={() => navigate("/members")}>
          Kembali ke Senarai
        </Button>
      </Box>
    );
  }

  const editField = (field, props = {}) => editMode ? (
    <TextField fullWidth size="small" value={member[field] ?? ""}
      onChange={e => setMember({ ...member, [field]: e.target.value })} {...props} />
  ) : null;

  const viewOrEdit = (field, display, props = {}) =>
    editMode ? editField(field, props) : (display ?? member[field] ?? "—");

  return (
    <Box>
      <PageHeader
        title={member.husbandName}
        subtitle="Maklumat Bancian & Penilaian Ahli"
        backTo="/members"
        actions={
          editMode ? (
            <>
              <Button variant="outlined" size="small"
                onClick={() => { setEditMode(false); fetchMember(); }}>
                Batal
              </Button>
              <Button variant="contained" size="small" onClick={handleSave} disabled={saving}>
                {saving ? "Menyimpan…" : "Simpan"}
              </Button>
            </>
          ) : (
            <Button variant="contained" size="small" onClick={() => setEditMode(true)}>
              Ubah Maklumat
            </Button>
          )
        }
      />

      <Box>

        {/* Profile Hero */}
        <Card sx={{ mb: 3 }}>
          <CardContent sx={{
            display: "flex", alignItems: "center", gap: 3,
            p: { xs: 3, md: 4 }, flexWrap: "wrap",
          }}>
            <Avatar sx={{
              width: 64, height: 64, fontSize: 24, fontWeight: 700,
              background: "linear-gradient(135deg, #0D5C42, #3DA77D)",
            }}>
              {member.husbandName.charAt(0)}
            </Avatar>

            <Box sx={{ flex: 1, minWidth: 200 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, flexWrap: "wrap", mb: 0.5 }}>
                <Typography variant="h5">{member.husbandName}</Typography>
                <Chip
                  label={statusMs(member.status)}
                  color={statusColor(member.status)}
                  size="small"
                  sx={{ fontWeight: 600 }}
                />
              </Box>
              <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
                {[member.currentJob, [member.district, member.state].filter(Boolean).join(", "), member.phone]
                  .filter(Boolean)
                  .map((v, i) => (
                    <Typography key={i} variant="body2" color="text.secondary">{v}</Typography>
                  ))}
              </Box>
            </Box>

            {!isMobile && (
              <Box sx={{ display: "flex", gap: 3, flexShrink: 0 }}>
                {[
                  { label:"Umur", value: member.age ? `${member.age} thn` : "—" },
                  { label:"Isteri", value: (member.wives ?? []).filter(Boolean).length || "—" },
                  { label:"Anak", value: (member.marriedChildren ?? 0) + (member.unmarriedChildren ?? 0) },
                  { label:"Skor purata", value: avgScore + "/5", color: scoreColor(theme, avgScore) },
                ].map(({ label, value, color }) => (
                  <Box key={label} sx={{ textAlign: "center" }}>
                    <Typography sx={{ fontSize: 18, fontWeight: 700, color: color || "text.primary" }}>{value}</Typography>
                    <Typography sx={{ fontSize: 11, color: "text.secondary", mt: "2px" }}>{label}</Typography>
                  </Box>
                ))}
              </Box>
            )}
          </CardContent>
        </Card>

        {/* Tabs */}
        <Box sx={{ borderBottom: 1, borderColor: "divider", mb: 3 }}>
          <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)} variant="scrollable">
            <Tab label="Profil" />
            <Tab label="Kehidupan" />
            <Tab label="Penilaian" />
          </Tabs>
        </Box>

        {/* Tab Panel */}
        <Card>
          <CardContent sx={{ p: { xs: 3, md: 4 } }}>

            {/* PROFIL */}
            {activeTab === 0 && (
              <Box>
                <SectionTitle>Maklumat Peribadi</SectionTitle>
                <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
                  <Grid item xs={12} sm={6}>
                    <Field label="1. Nama Suami">
                      {viewOrEdit("husbandName")}
                    </Field>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Field label="2. Umur">
                      {editMode
                        ? editField("age", { type: "number" })
                        : (member.age != null ? `${member.age} tahun` : "—")}
                    </Field>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Field label="3. No. Telefon">
                      {viewOrEdit("phone", null, { type: "tel" })}
                    </Field>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Field label="9. Pekerjaan Sekarang">
                      {viewOrEdit("currentJob")}
                    </Field>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Field label="4. Alamat Rumah">
                      {viewOrEdit("homeAddress")}
                    </Field>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Field label="10. Nama Syarikat / Enterprise">
                      {viewOrEdit("companyName")}
                    </Field>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Field label="5. Daerah">
                      {viewOrEdit("district")}
                    </Field>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Field label="6. Negeri">
                      {editMode ? (
                        <TextField select fullWidth size="small" value={member.state ?? ""}
                          onChange={e => setMember({ ...member, state: e.target.value })}>
                          <MenuItem value="">— Pilih negeri —</MenuItem>
                          {MALAYSIA_STATE_OPTIONS.map(n => <MenuItem key={n} value={n}>{n}</MenuItem>)}
                        </TextField>
                      ) : (member.state || "—")}
                    </Field>
                  </Grid>
                </Grid>

                <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
                  <Grid item xs={12} sm={6}>
                    <Field label="7. Bilangan Anak (Sudah Berkahwin)">
                      {editMode
                        ? editField("marriedChildren", { type: "number", inputProps: { min: 0 } })
                        : (member.marriedChildren ?? "—")}
                    </Field>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Field label="8. Bilangan Anak (Belum Berkahwin)">
                      {editMode
                        ? editField("unmarriedChildren", { type: "number", inputProps: { min: 0 } })
                        : (member.unmarriedChildren ?? "—")}
                    </Field>
                  </Grid>
                </Grid>

                {/* Wives */}
                <Box sx={{ borderTop: "1px solid", borderColor: "divider", pt: 3 }}>
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.75 }}>
                    <SectionTitle sx={{ mb: 0 }}>Nama Isteri</SectionTitle>
                    {editMode && (
                      <Button size="small" variant="outlined" startIcon={<AddIcon />}
                        onClick={() => setMember({ ...member, wives: [...(member.wives ?? []), ""] })}>
                        Tambah isteri
                      </Button>
                    )}
                  </Box>

                  {editMode ? (
                    (member.wives ?? []).length > 0 ? (
                      <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                        {member.wives.map((w, i) => (
                          <Box key={i} sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                            <Typography sx={{ fontSize: 12, color: "text.secondary", minWidth: 64 }}>Isteri {i+1}</Typography>
                            <TextField fullWidth size="small" value={w}
                              onChange={e => { const ws=[...(member.wives??[])]; ws[i]=e.target.value; setMember({...member, wives:ws}); }}
                              placeholder={`Nama isteri ${i+1}`}/>
                            <IconButton color="error" size="small"
                              onClick={() => setMember({...member, wives:(member.wives??[]).filter((_,j)=>j!==i)})}>
                              <DeleteIcon fontSize="small"/>
                            </IconButton>
                          </Box>
                        ))}
                      </Box>
                    ) : <EmptyState text="Tiada rekod isteri." />
                  ) : (
                    (member.wives ?? []).filter(Boolean).length > 0 ? (
                      <Box sx={{ display: "flex", flexDirection: "column", gap: 0.75 }}>
                        {(member.wives ?? []).filter(Boolean).map((w, i) => (
                          <Box key={i} sx={{ p: 1.25, bgcolor: "background.default", borderRadius: 1, fontSize: 14 }}>
                            <Typography component="span" variant="caption" color="text.secondary" sx={{ mr: 1 }}>Isteri {i+1}</Typography>
                            {w}
                          </Box>
                        ))}
                      </Box>
                    ) : <Typography variant="body2" color="text.secondary">Tiada</Typography>
                  )}
                </Box>
              </Box>
            )}

            {/* KEHIDUPAN */}
            {activeTab === 1 && (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 3.5 }}>
                <SectionTitle>Maklumat Kehidupan</SectionTitle>

                {[
                  { key:"struggleUnderstanding",   num:1, title:"Kefahaman tentang Perjuangan", hint:"Adakah perjuangan masih ada / mencari kebenaran / masih hendakkan J atau tidak / RM." },
                  { key:"familySituation",          num:2, title:"Kekeluargaan", hint:"Bagaimana proses baiki diri, keluarga / di mana anak-anak / pendidikan anak-anak bagaimana." },
                  { key:"welfareStatus",            num:3, title:"Kebajikan", hint:"Bagaimana keadaan rumah / makan minum / sakit pening / hutang-hutang berkaitan GISBH." },
                  { key:"complianceLevel",          num:5, title:"Pematuhan", hint:"Bagaimana kefahaman tentang pematuhan fatwa / pematuhan perniagaan." },
                ].map(({ key, num, title, hint }) => (
                  <Box key={key}>
                    <Box sx={{ mb: 1.25 }}>
                      <Typography sx={{ fontSize: 15, fontWeight: 600, mb: 0.5 }}>{num}. {title}</Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.5 }}>{hint}</Typography>
                    </Box>
                    {editMode ? (
                      <TextField fullWidth multiline minRows={3} size="small"
                        value={member[key] ?? ""}
                        onChange={e => setMember({ ...member, [key]: e.target.value })} />
                    ) : (
                      <Box sx={{ fontSize: 14, lineHeight: 1.7, bgcolor: "background.default", p: 2, borderRadius: 1 }}>
                        {member[key] || "—"}
                      </Box>
                    )}
                  </Box>
                ))}

                {/* 5P */}
                <Box>
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 1.25 }}>
                    <Box>
                      <Typography sx={{ fontSize: 15, fontWeight: 600, mb: 0.5 }}>4. 5P</Typography>
                      <Typography variant="caption" color="text.secondary">
                        Perniagaan / pertanian / penternakan / perikanan / taugeh.
                      </Typography>
                    </Box>
                    {editMode && (
                      <Button size="small" variant="outlined" startIcon={<AddIcon />}
                        onClick={() => setMember({ ...member, fivePActivities: [...(member.fivePActivities ?? []), ""] })}>
                        Tambah
                      </Button>
                    )}
                  </Box>

                  {editMode ? (
                    (member.fivePActivities ?? []).length > 0 ? (
                      <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                        {(member.fivePActivities ?? []).map((a, i) => (
                          <Box key={i} sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                            <TextField fullWidth size="small" value={a}
                              onChange={e => { const arr=[...(member.fivePActivities??[])]; arr[i]=e.target.value; setMember({...member, fivePActivities:arr}); }}
                              placeholder={`Aktiviti ${i+1}`}/>
                            <IconButton color="error" size="small"
                              onClick={() => setMember({...member, fivePActivities:(member.fivePActivities??[]).filter((_,j)=>j!==i)})}>
                              <DeleteIcon fontSize="small"/>
                            </IconButton>
                          </Box>
                        ))}
                      </Box>
                    ) : <EmptyState text='Tiada aktiviti. Klik "+ Tambah".' />
                  ) : (
                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                      {(member.fivePActivities ?? []).filter(Boolean).length > 0
                        ? (member.fivePActivities ?? []).filter(Boolean).map((a, i) => (
                            <Chip key={i} label={a} size="small" variant="outlined"
                              sx={{ color: "primary.main", borderColor: "primary.light", fontWeight: 500 }} />
                          ))
                        : <Typography variant="body2" color="text.secondary">Tiada</Typography>
                      }
                    </Box>
                  )}
                </Box>
              </Box>
            )}

            {/* PENILAIAN */}
            {activeTab === 2 && (
              <Box>
                <SectionTitle>Bahagian C — Penilaian (Skor 1–5)</SectionTitle>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  5 = Terbaik &nbsp;·&nbsp; 4 = Baik &nbsp;·&nbsp; 3 = Sederhana &nbsp;·&nbsp; 2 = Lemah &nbsp;·&nbsp; 1 = Paling tidak baik
                </Typography>

                <Grid container spacing={2} sx={{ mb: 3 }}>
                  {[
                    { key:"struggleAssessment",         label:"1. Kefahaman tentang perjuangan di era kini" },
                    { key:"familyManagementAssessment", label:"2. Menguruskan kekeluargaan mengikut Islam" },
                    { key:"welfareAssessment",          label:"3. Kebajikan, keperluan keluarga selesai" },
                    { key:"fivePAssessment",            label:"4. Kefahaman dan perlaksanaan 5P" },
                    { key:"complianceAssessment",       label:"5. Kefahaman tentang fatwa dan pematuhan undang-undang" },
                  ].map(({ key, label }) => (
                    <Grid item xs={12} sm={6} key={key}>
                      <ScoreCard
                        label={label}
                        score={member[key]}
                        editMode={editMode}
                        onChange={v => setMember({ ...member, [key]: v })}
                      />
                    </Grid>
                  ))}

                  {/* Overall */}
                  <Grid item xs={12} sm={6}>
                    <Card sx={{
                      height: "100%",
                      background: "linear-gradient(135deg, #E6F4EE, #EEF2FF)",
                      borderColor: "primary.light",
                    }}>
                      <CardContent sx={{ display: "flex", flexDirection: "column", gap: 1.5, height: "100%" }}>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: "primary.main" }}>Purata Keseluruhan</Typography>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.75 }}>
                          <ScoreRing score={avgScore} />
                          <Box>
                            <Typography sx={{ fontSize: 28, fontWeight: 700, color: scoreColor(theme, avgScore) }}>
                              {avgScore}<Box component="span" sx={{ fontSize: 14, color: "text.secondary", fontWeight: 400 }}>/5</Box>
                            </Typography>
                            <Typography sx={{ fontSize: 13, color: scoreColor(theme, avgScore), fontWeight: 600, mt: "2px" }}>
                              {scoreLabel(avgScore)}
                            </Typography>
                          </Box>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>

                {/* Summary */}
                <Box sx={{ borderTop: "1px solid", borderColor: "divider", pt: 3 }}>
                  <Typography sx={{ fontSize: 15, fontWeight: 600, mb: 1.5 }}>6. Rumusan</Typography>
                  {editMode ? (
                    <TextField fullWidth multiline minRows={5} size="small"
                      value={member.summary ?? ""}
                      onChange={e => setMember({ ...member, summary: e.target.value })} />
                  ) : (
                    <Box sx={{ fontSize: 14, lineHeight: 1.7, bgcolor: "background.default", p: 2, borderRadius: 1 }}>
                      {member.summary || "—"}
                    </Box>
                  )}
                </Box>
              </Box>
            )}
          </CardContent>
        </Card>

        {/* Footer */}
        <Box sx={{ mt: 2, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1 }}>
          <Typography variant="caption" color="text.secondary">ID Ahli: #{member.id}</Typography>
          <Typography variant="caption" color="text.secondary">
            Sertai: {fmtDate(member.joinDate)} &nbsp;·&nbsp; Kemaskini: {fmtDate(member.lastUpdated)}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}

export default MemberDetail;
