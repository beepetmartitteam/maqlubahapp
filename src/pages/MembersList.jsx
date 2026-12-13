import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  MenuItem,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { Add as AddIcon } from "@mui/icons-material";
import { memberAPI } from "../api/member";
import { PageHeader } from "../components/ui";

const MALAYSIA_STATE_OPTIONS = [
  "PERLIS","KEDAH","P. PINANG","PERAK","SELANGOR","WP KL / PJ","WP LABUAN",
  "NEGERI SEMBILAN","MELAKA","JOHOR","PAHANG","TERENGGANU","KELANTAN","SABAH","SARAWAK",
];

const INITIAL_MEMBERS = [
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
    struggleUnderstanding: "Still searching for truth, believes struggle continues",
    familySituation: "Children in local schools, working on self-improvement",
    welfareStatus: "House in good condition, some debts from previous operations",
    fivePActivities: ["Business", "Agriculture"],
    complianceLevel: "Good understanding of fatwa compliance",
    struggleAssessment: 4,
    familyManagementAssessment: 3,
    welfareAssessment: 3,
    fivePAssessment: 4,
    complianceAssessment: 3,
    summary: "Active member with good business background, working on family welfare improvement",
    status: "active",
    joinDate: "2020-01-15",
    lastUpdated: "2024-05-10"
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
    struggleUnderstanding: "Strong belief in continuing the struggle",
    familySituation: "Children in primary and secondary school, family-oriented",
    welfareStatus: "Moderate living conditions, minimal debt",
    fivePActivities: ["Agriculture", "Livestock"],
    complianceLevel: "High compliance with religious guidelines",
    struggleAssessment: 5,
    familyManagementAssessment: 4,
    welfareAssessment: 3,
    fivePAssessment: 5,
    complianceAssessment: 5,
    summary: "Dedicated farmer with strong religious commitment, good family management",
    status: "active",
    joinDate: "2019-06-20",
    lastUpdated: "2024-05-08"
  },
  {
    id: 3,
    husbandName: "Rashid bin Rahman",
    age: 52,
    phone: "+60123456791",
    homeAddress: "No. 789, Jalan Industri, Bandar Baru",
    district: "Shah Alam",
    state: "Selangor",
    wives: ["Siti Aishah binti Abdul", "Khadijah binti Mohammad", "Zainab binti Hassan"],
    marriedChildren: 4,
    unmarriedChildren: 1,
    currentJob: "Contractor",
    companyName: "Rashid Construction & Trading",
    struggleUnderstanding: "Uncertain about current direction, seeking clarity",
    familySituation: "Mixed family situation, some children married and working",
    welfareStatus: "Good housing condition, significant debts from business",
    fivePActivities: ["Business", "Construction"],
    complianceLevel: "Moderate compliance, needs improvement",
    struggleAssessment: 2,
    familyManagementAssessment: 3,
    welfareAssessment: 2,
    fivePAssessment: 3,
    complianceAssessment: 2,
    summary: "Experienced contractor facing financial challenges, needs guidance and support",
    status: "inactive",
    joinDate: "2018-03-10",
    lastUpdated: "2024-04-15"
  },
  {
    id: 4,
    husbandName: "Zainal bin Karim",
    age: 41,
    phone: "+60123456792",
    homeAddress: "No. 321, Jalan Permai, Taman Sentosa",
    district: "Petaling Jaya",
    state: "Selangor",
    wives: ["Mariam binti Sulaiman"],
    marriedChildren: 2,
    unmarriedChildren: 2,
    currentJob: "Fisherman",
    companyName: "Zainal Fishing Enterprise",
    struggleUnderstanding: "Committed to the cause, active participant",
    familySituation: "Stable family, children doing well in education",
    welfareStatus: "Basic living conditions, no significant debt",
    fivePActivities: ["Fishing", "Agriculture"],
    complianceLevel: "High level of compliance",
    struggleAssessment: 4,
    familyManagementAssessment: 4,
    welfareAssessment: 3,
    fivePAssessment: 4,
    complianceAssessment: 4,
    summary: "Dedicated fisherman with strong family values and good compliance",
    status: "active",
    joinDate: "2021-02-28",
    lastUpdated: "2024-05-12"
  },
  {
    id: 5,
    husbandName: "Ismail bin Bakar",
    age: 48,
    phone: "+60123456793",
    homeAddress: "No. 654, Jalan Utama, Bandar Baru",
    district: "Klang",
    state: "Selangor",
    wives: ["Aminah binti Rahman", "Salwah binti Ismail", "Nurul binti Hassan", "Siti binti Mohammad"],
    marriedChildren: 5,
    unmarriedChildren: 3,
    currentJob: "Business Owner",
    companyName: "Ismail Trading Group",
    struggleUnderstanding: "Very committed, strong leadership qualities",
    familySituation: "Large family, managing well despite challenges",
    welfareStatus: "Good living standards, some business-related debt",
    fivePActivities: ["Business", "Agriculture", "Livestock"],
    complianceLevel: "Excellent compliance and understanding",
    struggleAssessment: 5,
    familyManagementAssessment: 4,
    welfareAssessment: 4,
    fivePAssessment: 5,
    complianceAssessment: 5,
    summary: "Strong leader with large family, excellent business acumen and high compliance",
    status: "active",
    joinDate: "2017-11-15",
    lastUpdated: "2024-05-11"
  }
];

const scoreColor = (theme, s) =>
  s >= 4 ? theme.palette.success.main : s >= 3 ? theme.palette.warning.main : theme.palette.error.main;
const scoreBg = (theme, s) =>
  s >= 4 ? theme.palette.success.light : s >= 3 ? theme.palette.warning.light : theme.palette.error.light;

const fmtDate = (d) =>
  d
    ? new Date(d).toLocaleDateString("ms-MY", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";

const statusMs = (s) => ({ active: "Aktif", inactive: "Tidak aktif", pending: "Menunggu" }[s] ?? s ?? "—");
const statusColor = (s) => ({ active: "success", inactive: "error", pending: "warning" }[s] || "default");

const ScoreRing = ({ score }) => {
  const theme = useTheme();
  const r = 18;
  const circ = 2 * Math.PI * r;
  const pct = (score / 5) * circ;
  const col = scoreColor(theme, score);
  return (
    <svg width="52" height="52" style={{ flexShrink: 0 }}>
      <circle cx="26" cy="26" r={r} fill="none" stroke={theme.palette.divider} strokeWidth="4" />
      <circle
        cx="26" cy="26" r={r} fill="none" stroke={col} strokeWidth="4"
        strokeDasharray={`${pct} ${circ}`} strokeLinecap="round"
        transform="rotate(-90 26 26)"
        style={{ transition: "stroke-dasharray .4s ease" }}
      />
      <text x="26" y="31" textAnchor="middle" fontSize="13" fontWeight="700" fill={col}>
        {score}
      </text>
    </svg>
  );
};

function MembersList() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterState, setFilterState] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const navigate = useNavigate();

  const fetchMembers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem("token");
      const response = await memberAPI.getMembers(token);

      if (response.success) {
        setMembers(response.data);
      } else {
        setError(response.error || "Gagal memuatkan senarai ahli");
        setMembers(INITIAL_MEMBERS);
      }
    } catch {
      setError("Gagal menyambung ke pelayan");
      setMembers(INITIAL_MEMBERS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  const handleMemberClick = (member) => {
    navigate(`/member-detail/${member.id}`);
  };

  const filteredMembers = members.filter((member) => {
    const name = (member.husbandName || "").toLowerCase();
    const job = (member.currentJob || "").toLowerCase();
    const phone = member.phone || "";
    const matchesSearch =
      name.includes(searchTerm.toLowerCase()) ||
      phone.includes(searchTerm) ||
      job.includes(searchTerm.toLowerCase());
    const matchesState = !filterState || member.state === filterState;
    const matchesStatus = !filterStatus || member.status === filterStatus;

    return matchesSearch && matchesState && matchesStatus;
  });

  const stateOptions = useMemo(() => {
    const set = new Set((members ?? []).map((m) => m.state).filter(Boolean));
    return Array.from(set).sort((a, b) => String(a).localeCompare(String(b)));
  }, [members]);

  const stats = useMemo(() => {
    const total = members.length;
    const active = members.filter((m) => m.status === "active").length;
    const kids = members.reduce((acc, m) => acc + ((m.marriedChildren ?? 0) + (m.unmarriedChildren ?? 0)), 0);
    const states = new Set(members.map((m) => m.state).filter(Boolean)).size;
    return { total, active, kids, states };
  }, [members]);

  return (
    <Box>
      <PageHeader
        title="Pengurusan Ahli"
        subtitle="Urus profil ahli dan maklumat keahlian"
        actions={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate("/members/add")}
          >
            Daftar Ahli
          </Button>
        }
      />

      <Box>
        {error && (
          <Alert severity="warning" sx={{ mb: 2 }}
            action={
              <Button color="inherit" size="small" onClick={fetchMembers} disabled={loading}>
                {loading ? "Memuatkan…" : "Cuba lagi"}
              </Button>
            }>
            {error}
          </Alert>
        )}

        {/* Filters */}
        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth label="Carian"
                  placeholder="Nama, telefon, pekerjaan…"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <TextField
                  select fullWidth label="Negeri"
                  value={filterState}
                  onChange={(e) => setFilterState(e.target.value)}
                >
                  <MenuItem value="">Semua negeri</MenuItem>
                  {stateOptions.map((s) => (
                    <MenuItem key={s} value={s}>{s}</MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <TextField
                  select fullWidth label="Status"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <MenuItem value="">Semua status</MenuItem>
                  <MenuItem value="active">Aktif</MenuItem>
                  <MenuItem value="inactive">Tidak aktif</MenuItem>
                  <MenuItem value="pending">Menunggu</MenuItem>
                </TextField>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Stats */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Box sx={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 1.5, flexWrap: "wrap", mb: 1.5 }}>
              <Typography sx={{ fontSize: 14, fontWeight: 700, color: "text.secondary", textTransform: "uppercase", letterSpacing: "0.07em" }}>
                Ringkasan
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Dikemas kini: {members.length ? fmtDate(new Date().toISOString()) : "—"}
              </Typography>
            </Box>
            <Grid container spacing={2}>
              {[
                { label: "Jumlah ahli", value: stats.total, color: "primary.main" },
                { label: "Ahli aktif", value: stats.active, color: "success.main" },
                { label: "Jumlah anak", value: stats.kids, color: "warning.main" },
                { label: "Bilangan negeri", value: stats.states, color: "text.primary" },
              ].map((s) => (
                <Grid item xs={6} md={3} key={s.label}>
                  <Box sx={{
                    p: 1.5, bgcolor: "background.default", borderRadius: 1,
                    border: "1px solid", borderColor: "divider",
                  }}>
                    <Typography sx={{ fontSize: 18, fontWeight: 800, color: s.color }}>{s.value}</Typography>
                    <Typography variant="caption" color="text.secondary">{s.label}</Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>

        {/* Member cards */}
        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Grid container spacing={2}>
            {filteredMembers.map((member) => {
              const avg = Math.round(
                ((member.struggleAssessment ?? 0) +
                  (member.familyManagementAssessment ?? 0) +
                  (member.welfareAssessment ?? 0) +
                  (member.fivePAssessment ?? 0) +
                  (member.complianceAssessment ?? 0)) /
                  5
              );

              return (
                <Grid item xs={12} md={6} key={member.id}>
                  <Card
                    onClick={() => handleMemberClick(member)}
                    sx={{
                      height: "100%", cursor: "pointer",
                      transition: "transform .15s, box-shadow .15s",
                      "&:hover": { transform: "translateY(-2px)", boxShadow: 3 },
                    }}
                  >
                    <CardContent sx={{ p: { xs: 2.25, md: 2.5 }, "&:last-child": { pb: { xs: 2.25, md: 2.5 } } }}>
                      <Box sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 1.5 }}>
                        <Box sx={{ minWidth: 0 }}>
                          <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, flexWrap: "wrap", mb: 0.5 }}>
                            <Typography sx={{ fontSize: 16, fontWeight: 800, lineHeight: 1.2, wordBreak: "break-word" }}>
                              {member.husbandName || "—"}
                            </Typography>
                            <Chip
                              label={statusMs(member.status)}
                              color={statusColor(member.status)}
                              size="small"
                              sx={{ fontWeight: 700 }}
                            />
                          </Box>
                          <Box sx={{ display: "flex", gap: 1.75, flexWrap: "wrap" }}>
                            {[member.currentJob, [member.district, member.state].filter(Boolean).join(", "), member.phone]
                              .filter(Boolean)
                              .map((v, i) => (
                                <Typography key={i} variant="body2" color="text.secondary">{v}</Typography>
                              ))}
                          </Box>
                        </Box>

                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, flexShrink: 0 }}>
                          <ScoreRing score={avg} />
                          {!isMobile && (
                            <Box sx={{ textAlign: "right" }}>
                              <Typography sx={{ fontSize: 12, color: "text.secondary", fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase" }}>
                                Purata
                              </Typography>
                              <Typography sx={{ fontSize: 16, fontWeight: 800, color: scoreColor(theme, avg) }}>
                                {avg}/5
                              </Typography>
                            </Box>
                          )}
                        </Box>
                      </Box>

                      <Grid container spacing={1.5} sx={{ mt: 1.5 }}>
                        {[
                          { label: "Umur", value: member.age != null ? `${member.age} thn` : "—" },
                          { label: "Isteri", value: (member.wives ?? []).filter(Boolean).length || "—" },
                          { label: "Anak", value: (member.marriedChildren ?? 0) + (member.unmarriedChildren ?? 0) },
                        ].map((it) => (
                          <Grid item xs={4} key={it.label}>
                            <Box sx={{
                              p: 1.25, bgcolor: "background.default", borderRadius: 1,
                              border: "1px solid", borderColor: "divider",
                            }}>
                              <Typography sx={{ fontSize: 11, fontWeight: 700, color: "text.secondary", letterSpacing: "0.06em", textTransform: "uppercase" }}>
                                {it.label}
                              </Typography>
                              <Typography sx={{ mt: 0.5, fontSize: 14, fontWeight: 700 }}>{it.value}</Typography>
                            </Box>
                          </Grid>
                        ))}
                      </Grid>

                      <Box sx={{ mt: 1.5, display: "flex", gap: 1, flexWrap: "wrap" }}>
                        {[
                          { label: "Perjuangan", v: member.struggleAssessment ?? 0 },
                          { label: "Keluarga", v: member.familyManagementAssessment ?? 0 },
                          { label: "Kebajikan", v: member.welfareAssessment ?? 0 },
                          { label: "5P", v: member.fivePAssessment ?? 0 },
                          { label: "Pematuhan", v: member.complianceAssessment ?? 0 },
                        ].map((s) => (
                          <Chip
                            key={s.label}
                            label={`${s.label}: ${s.v}/5`}
                            size="small"
                            sx={{
                              fontWeight: 700, fontSize: 12,
                              color: scoreColor(theme, s.v),
                              bgcolor: scoreBg(theme, s.v),
                              border: "1px solid",
                              borderColor: "divider",
                            }}
                          />
                        ))}
                      </Box>

                      <Box sx={{ mt: 1.75, display: "flex", justifyContent: "space-between", gap: 1.25, flexWrap: "wrap" }}>
                        <Typography variant="caption" color="text.secondary">
                          Sertai: {fmtDate(member.joinDate)}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Kemaskini: {fmtDate(member.lastUpdated)}
                        </Typography>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        )}

        {!loading && filteredMembers.length === 0 && (
          <Card sx={{ mt: 2 }}>
            <CardContent sx={{ textAlign: "center", py: 5 }}>
              <Typography sx={{ fontSize: 40, mb: 1 }}>👥</Typography>
              <Typography variant="h6" sx={{ mb: 0.5 }}>Tiada ahli dijumpai</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
                {searchTerm || filterState || filterStatus
                  ? "Cuba laraskan penapis atau kata carian."
                  : "Mula dengan mendaftarkan ahli pertama."}
              </Typography>
              <Button variant="contained" onClick={() => navigate("/members/add")}>
                Daftar ahli
              </Button>
            </CardContent>
          </Card>
        )}
      </Box>
    </Box>
  );
}

export default MembersList;
