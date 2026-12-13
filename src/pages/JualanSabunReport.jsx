import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  InputAdornment,
  LinearProgress,
  MenuItem,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  CheckCircleOutline as PaidIcon,
  ContentCopy as CopyIcon,
  Groups as GroupsIcon,
  PaymentsOutlined as TotalIcon,
  Search as SearchIcon,
  Visibility as VisibilityIcon,
  WhatsApp as WhatsAppIcon,
} from "@mui/icons-material";
import { apiFetch, getStoredUser } from "../utils/api";
import { EmptyState, ModuleTabs, PageHeader, StatCard } from "../components/ui";
import { JUALAN_TABS } from "../config/navigation";

const MONTHS = [
  { value: 1, label: "Januari" },
  { value: 2, label: "Februari" },
  { value: 3, label: "Mac" },
  { value: 4, label: "April" },
  { value: 5, label: "Mei" },
  { value: 6, label: "Jun" },
  { value: 7, label: "Julai" },
  { value: 8, label: "Ogos" },
  { value: 9, label: "September" },
  { value: 10, label: "Oktober" },
  { value: 11, label: "November" },
  { value: 12, label: "Disember" },
];

const WEEKS = [
  { value: 1, label: "Minggu 1" },
  { value: 2, label: "Minggu 2" },
  { value: 3, label: "Minggu 3" },
  { value: 4, label: "Minggu 4" },
];

function JualanSabunReport() {
  const currentUser = getStoredUser();
  const now = new Date();

  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedWeek, setSelectedWeek] = useState(Math.min(4, Math.ceil(now.getDate() / 7)));
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [selectedGroupFilter, setSelectedGroupFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const [isAdmin, setIsAdmin] = useState(currentUser?.role === "admin");
  const [groups, setGroups] = useState([]);
  const [amounts, setAmounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [snackMsg, setSnackMsg] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [kumpulanRes, recordRes] = await Promise.all([
          apiFetch("/jualan/kumpulan"),
          apiFetch(`/jualan/records/${selectedMonth}/${selectedWeek}/${selectedYear}`),
        ]);
        if (!active) return;
        const fetchedGroups = kumpulanRes?.data || [];
        setIsAdmin(Boolean(kumpulanRes?.isAdmin));
        setGroups(fetchedGroups);

        const nextAmounts = {};
        if (recordRes?.success && Array.isArray(recordRes?.data?.details)) {
          const details = recordRes.data.details;
          fetchedGroups.forEach((grp) => {
            (grp.members || []).forEach((m) => {
              const match = details.find(
                (d) =>
                  d.folderId === grp.id &&
                  ((d.memberId && Number(d.memberId) === Number(m.id)) ||
                    (d.memberName && d.memberName.toLowerCase() === m.name.toLowerCase()))
              );
              if (match) {
                nextAmounts[m.id] = Number(match.amount) || 0;
              }
            });
          });
        }
        setAmounts(nextAmounts);
      } catch (err) {
        if (active) setSnackMsg(err.message || "Gagal memuatkan laporan");
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [selectedMonth, selectedWeek, selectedYear]);

  const visibleGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return groups.filter((g) => {
      if (isAdmin && selectedGroupFilter !== "ALL" && g.id !== selectedGroupFilter) {
        return false;
      }
      if (!q) return true;
      return (
        g.label.toLowerCase().includes(q) ||
        (g.leaderName || "").toLowerCase().includes(q) ||
        (g.members || []).some((m) => m.name.toLowerCase().includes(q))
      );
    });
  }, [groups, isAdmin, selectedGroupFilter, searchQuery]);

  const stats = useMemo(() => {
    let totalAhli = 0;
    let totalBayar = 0;
    let grandTotal = 0;
    visibleGroups.forEach((g) => {
      (g.members || []).forEach((m) => {
        totalAhli += 1;
        const amt = Number(amounts[m.id] || 0);
        grandTotal += amt;
        if (amt > 0) totalBayar += 1;
      });
    });
    return { totalAhli, totalBayar, grandTotal };
  }, [visibleGroups, amounts]);

  const reportText = useMemo(() => {
    const monthName = MONTHS.find((m) => m.value === selectedMonth)?.label || selectedMonth;
    const weekName = WEEKS.find((w) => w.value === selectedWeek)?.label || `Minggu ${selectedWeek}`;
    const blocks = visibleGroups.map((g) => {
      const members = g.members || [];
      const gTotal = members.reduce((s, m) => s + Number(amounts[m.id] || 0), 0);
      const rows = members.map((m, idx) => {
        const prefix = idx === 0 ? "👤 " : `${idx + 1}. `;
        const amt = Number(amounts[m.id] || 0);
        return `${prefix}${m.name}${amt > 0 ? ` — RM ${amt}` : " — Belum"}`;
      });
      return `*📁 ${g.label} :*\nJUMLAH : ${members.length} Orang\n${rows.join("\n")}\nTotal: RM ${gTotal.toLocaleString()}`;
    });
    return `🗓️ *LAPORAN JUALAN SABUN (${weekName}, ${monthName} ${selectedYear})*\n\n${blocks.join(
      "\n\n"
    )}\n\n💰 *JUMLAH KESELURUHAN: RM ${stats.grandTotal.toLocaleString()}*`;
  }, [visibleGroups, amounts, selectedMonth, selectedWeek, selectedYear, stats.grandTotal]);

  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(reportText);
      setSnackMsg("Laporan disalin ke clipboard");
    } catch {
      setSnackMsg("Gagal menyalin teks");
    }
  };

  const shareWA = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(reportText)}`, "_blank");
  };

  const monthLabel = MONTHS.find((m) => m.value === selectedMonth)?.label || "";
  const weekLabel = WEEKS.find((w) => w.value === selectedWeek)?.label || "";

  return (
    <Box>
      <PageHeader
        title="Laporan Jualan Sabun"
        subtitle={`${monthLabel} ${selectedYear} · ${weekLabel}${isAdmin ? " · Semua Kumpulan" : " · Kumpulan Anda"}`}
        badge={isAdmin ? "Admin" : "Ketua Kumpulan"}
        actions={
          <Stack direction="row" spacing={1} flexWrap="wrap">
            <Button
              variant="outlined"
              size="small"
              startIcon={<VisibilityIcon />}
              onClick={() => setPreviewOpen(true)}
              disabled={visibleGroups.length === 0}
            >
              Pratonton
            </Button>
            <Button
              variant="outlined"
              size="small"
              startIcon={<CopyIcon />}
              onClick={copyText}
              disabled={visibleGroups.length === 0}
            >
              Salin Rekap
            </Button>
            <Button
              variant="contained"
              color="success"
              size="small"
              startIcon={<WhatsAppIcon />}
              onClick={shareWA}
              disabled={visibleGroups.length === 0}
            >
              WhatsApp
            </Button>
          </Stack>
        }
      />

      <ModuleTabs items={JUALAN_TABS} />

      {/* Filters */}
      <Card sx={{ mb: 3, mt: 2 }}>
        <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={6} sm={2.5}>
              <TextField
                select
                label="Bulan"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(parseInt(e.target.value, 10))}
              >
                {MONTHS.map((m) => (
                  <MenuItem key={m.value} value={m.value}>
                    {m.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={6} sm={2}>
              <TextField
                select
                label="Minggu"
                value={selectedWeek}
                onChange={(e) => setSelectedWeek(parseInt(e.target.value, 10))}
              >
                {WEEKS.map((w) => (
                  <MenuItem key={w.value} value={w.value}>
                    {w.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={1.5}>
              <TextField
                label="Tahun"
                type="number"
                value={selectedYear}
                onChange={(e) => setSelectedYear(parseInt(e.target.value, 10) || now.getFullYear())}
              />
            </Grid>
            {isAdmin && (
              <Grid item xs={12} sm={3}>
                <TextField
                  select
                  label="Filter Kumpulan"
                  value={selectedGroupFilter}
                  onChange={(e) => setSelectedGroupFilter(e.target.value)}
                >
                  <MenuItem value="ALL">Semua Kumpulan ({groups.length})</MenuItem>
                  {groups.map((g) => (
                    <MenuItem key={g.id} value={g.id}>
                      {g.label} — {g.leaderName || "Tiada Ketua"}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
            )}
            <Grid item xs={12} sm={isAdmin ? 3 : 6}>
              <TextField
                placeholder="Cari nama anggota..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" color="action" />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={6} sm={4}>
          <StatCard label="Jumlah Anggota" value={stats.totalAhli} icon={<GroupsIcon fontSize="small" />} />
        </Grid>
        <Grid item xs={6} sm={4}>
          <StatCard
            label="Sudah Bayar"
            value={`${stats.totalBayar} / ${stats.totalAhli}`}
            icon={<PaidIcon fontSize="small" />}
            color="success.main"
            softBg="success.light"
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <StatCard
            label="Kemasukan (RM)"
            value={`RM ${stats.grandTotal.toLocaleString()}`}
            icon={<TotalIcon fontSize="small" />}
            color="#0F6E4F"
            softBg="#E6F4EE"
          />
        </Grid>
      </Grid>

      {/* Stacked Kumpulan Report (No Tabs) */}
      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
          <CircularProgress />
        </Box>
      ) : visibleGroups.length === 0 ? (
        <EmptyState
          icon={<GroupsIcon fontSize="large" />}
          title="Tiada data laporan ditemui"
          description={
            isAdmin
              ? "Cuba tukar tapisan kumpulan atau kata kunci carian."
              : "Anda belum ditetapkan sebagai Ketua Kumpulan."
          }
        />
      ) : (
        <Stack spacing={2.5}>
          {visibleGroups.map((g) => {
            const members = g.members || [];
            const gTotal = members.reduce((s, m) => s + Number(amounts[m.id] || 0), 0);
            const gPaid = members.filter((m) => Number(amounts[m.id] || 0) > 0).length;
            const pct = members.length > 0 ? Math.round((gPaid / members.length) * 100) : 0;

            return (
              <Card key={g.id} sx={{ overflow: "hidden" }}>
                <Box
                  sx={{
                    px: 2.5,
                    py: 1.75,
                    bgcolor: "brand.50",
                    borderBottom: "1px solid",
                    borderColor: "divider",
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 1.5,
                  }}
                >
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                      📁 {g.label} :
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Ketua: <strong>{g.leaderName || "Belum ditetapkan"}</strong> • JUMLAH : {members.length} Orang
                    </Typography>
                  </Box>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Chip size="small" label={`${gPaid}/${members.length} bayar (${pct}%)`} variant="outlined" />
                    <Chip size="small" color="success" label={`RM ${gTotal.toLocaleString()}`} />
                  </Stack>
                </Box>
                <LinearProgress variant="determinate" value={pct} sx={{ height: 4, borderRadius: 0 }} />
                <Box>
                  {members.map((m, idx) => {
                    const amt = Number(amounts[m.id] || 0);
                    const paid = amt > 0;
                    const prefix = idx === 0 ? "👤" : `${idx + 1}.`;

                    return (
                      <Box
                        key={m.id}
                        sx={{
                          px: 2.5,
                          py: 1.1,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          borderBottom: idx < members.length - 1 ? "1px solid" : "none",
                          borderColor: "divider",
                          bgcolor: paid ? "rgba(15, 110, 79, 0.03)" : "transparent",
                        }}
                      >
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, minWidth: 0 }}>
                          <Typography
                            variant="body2"
                            sx={{
                              width: 26,
                              fontWeight: 700,
                              color: idx === 0 ? "primary.main" : "text.secondary",
                            }}
                          >
                            {prefix}
                          </Typography>
                          <Typography variant="body2" sx={{ fontWeight: idx === 0 || paid ? 600 : 400 }} noWrap>
                            {m.name}
                          </Typography>
                        </Box>
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 700,
                            color: paid ? "success.main" : "text.disabled",
                          }}
                        >
                          {paid ? `RM ${amt.toLocaleString()}` : "Belum"}
                        </Typography>
                      </Box>
                    );
                  })}
                </Box>
              </Card>
            );
          })}
        </Stack>
      )}

      {/* WhatsApp Preview Dialog */}
      <Dialog open={previewOpen} onClose={() => setPreviewOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Pratonton Laporan WhatsApp</DialogTitle>
        <Divider />
        <DialogContent>
          <Box
            component="pre"
            sx={{
              p: 2,
              borderRadius: 2,
              bgcolor: "grey.50",
              border: "1px solid",
              borderColor: "divider",
              whiteSpace: "pre-wrap",
              fontFamily: "monospace",
              fontSize: "0.8rem",
              maxHeight: 380,
              overflowY: "auto",
            }}
          >
            {reportText}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPreviewOpen(false)}>Tutup</Button>
          <Button variant="outlined" startIcon={<CopyIcon />} onClick={copyText}>
            Salin
          </Button>
          <Button variant="contained" color="success" startIcon={<WhatsAppIcon />} onClick={shareWA}>
            Hantar WhatsApp
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(snackMsg)}
        autoHideDuration={2500}
        onClose={() => setSnackMsg("")}
        message={snackMsg}
      />
    </Box>
  );
}

export default JualanSabunReport;
