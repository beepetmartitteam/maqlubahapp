import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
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
  IconButton,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  Add as AddIcon,
  CheckCircleOutline as PaidIcon,
  PaymentsOutlined as TotalIcon,
  ReceiptLong as RecordIcon,
  Visibility as ViewIcon,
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

function JualanSabunList() {
  const navigate = useNavigate();
  const currentUser = getStoredUser();

  const [selectedMonth, setSelectedMonth] = useState(0);
  const [selectedWeek, setSelectedWeek] = useState(0);
  const [selectedGroupFilter, setSelectedGroupFilter] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");

  const [isAdmin, setIsAdmin] = useState(currentUser?.role === "admin");
  const [groups, setGroups] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [detailRecord, setDetailRecord] = useState(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [kumpulanRes, recordsRes] = await Promise.all([
          apiFetch("/jualan/kumpulan"),
          apiFetch("/jualan/records"),
        ]);
        if (!active) return;
        setIsAdmin(Boolean(kumpulanRes?.isAdmin));
        setGroups(kumpulanRes?.data || []);
        setRecords(recordsRes?.data || []);
        setError("");
      } catch (err) {
        if (active) setError(err.message || "Gagal memuatkan senarai rekod");
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const normalizedRecords = useMemo(() => {
    return records.map((rec) => {
      const details = Array.isArray(rec.details) ? rec.details : [];
      if (isAdmin && selectedGroupFilter !== "ALL") {
        const scoped = details.filter((d) => d.folderId === selectedGroupFilter);
        return {
          ...rec,
          details: scoped,
          totalAmount: scoped.reduce((s, d) => s + Number(d.amount || 0), 0),
          totalMembers: scoped.length,
          paidMembers: scoped.filter((d) => Number(d.amount || 0) > 0).length,
        };
      }
      return {
        ...rec,
        totalAmount: Number(rec.totalAmount || 0),
        totalMembers: Number(rec.totalMembers || 0),
        paidMembers: Number(rec.paidMembers || 0),
      };
    });
  }, [records, isAdmin, selectedGroupFilter]);

  const filteredRecords = useMemo(() => {
    let filtered = normalizedRecords;

    if (selectedMonth !== 0) {
      filtered = filtered.filter((r) => Number(r.month) === selectedMonth);
    }

    if (selectedWeek !== 0) {
      filtered = filtered.filter((r) => Number(r.week) === selectedWeek);
    }

    if (isAdmin && selectedGroupFilter !== "ALL") {
      filtered = filtered.filter((r) => r.totalMembers > 0);
    }

    if (searchTerm.trim()) {
      const q = searchTerm.trim().toLowerCase();
      filtered = filtered.filter(
        (r) =>
          String(r.totalAmount).includes(q) ||
          String(r.paidMembers).includes(q) ||
          (r.status || "").toLowerCase().includes(q) ||
          (r.details || []).some(
            (d) =>
              (d.memberName || "").toLowerCase().includes(q) ||
              (d.folderLabel || "").toLowerCase().includes(q)
          )
      );
    }

    return [...filtered].sort(
      (a, b) =>
        new Date(b.recordDate || b.created_at || 0) -
        new Date(a.recordDate || a.created_at || 0)
    );
  }, [normalizedRecords, selectedMonth, selectedWeek, isAdmin, selectedGroupFilter, searchTerm]);

  const totalRecords = filteredRecords.length;
  const grandTotal = useMemo(
    () => filteredRecords.reduce((sum, r) => sum + Number(r.totalAmount || 0), 0),
    [filteredRecords]
  );
  const totalPaid = useMemo(
    () => filteredRecords.reduce((sum, r) => sum + Number(r.paidMembers || 0), 0),
    [filteredRecords]
  );

  const getStatusColor = (status) => {
    if (status === "active") return "success";
    if (status === "completed") return "info";
    return "default";
  };

  const getStatusText = (status) => {
    if (status === "active") return "Aktif";
    if (status === "completed") return "Selesai";
    return status || "Aktif";
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("ms-MY", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const exportToWhatsApp = () => {
    const monthName =
      selectedMonth === 0
        ? "Semua Bulan"
        : MONTHS.find((m) => m.value === selectedMonth)?.label;
    const weekName =
      selectedWeek === 0
        ? "Semua Minggu"
        : WEEKS.find((w) => w.value === selectedWeek)?.label;

    let text = `📊 *REKOD JUALAN SABUN*\n\n`;
    text += `📅 Tempoh: ${monthName} ${selectedWeek === 0 ? "" : weekName}\n`;
    text += `📈 Jumlah Rekod: ${totalRecords}\n`;
    text += `💰 Jumlah Kutipan: RM ${grandTotal.toLocaleString()}\n`;
    text += `👥 Jumlah Bayar: ${totalPaid} orang\n\n`;

    text += `*Senarai Rekod:*\n`;
    filteredRecords.forEach((record, index) => {
      const mLabel = MONTHS.find((m) => m.value === Number(record.month))?.label || record.month;
      text += `${index + 1}. Minggu ${record.week}, ${mLabel} ${record.year}\n`;
      text += `   RM ${Number(record.totalAmount || 0).toLocaleString()} • ${record.paidMembers}/${record.totalMembers} bayar\n\n`;
    });

    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
  };

  const detailGrouped = useMemo(() => {
    if (!detailRecord) return [];
    const map = new Map();
    (detailRecord.details || []).forEach((d) => {
      const key = d.folderId || "OTHER";
      if (!map.has(key)) {
        map.set(key, {
          folderId: key,
          folderLabel: d.folderLabel || key,
          items: [],
          total: 0,
        });
      }
      const entry = map.get(key);
      entry.items.push(d);
      entry.total += Number(d.amount || 0);
    });
    return Array.from(map.values());
  }, [detailRecord]);

  return (
    <Box>
      <PageHeader
        title="Senarai Rekod Jualan"
        subtitle={
          isAdmin
            ? "Sejarah rekod jualan sabun merangkumi semua kumpulan"
            : "Sejarah rekod jualan sabun untuk kumpulan anda"
        }
        badge={isAdmin ? "Admin" : "Ketua Kumpulan"}
        actions={
          <Stack direction="row" spacing={1}>
            <Button
              variant="outlined"
              color="success"
              size="small"
              onClick={exportToWhatsApp}
              startIcon={<WhatsAppIcon />}
              disabled={filteredRecords.length === 0}
            >
              Export WhatsApp
            </Button>
            <Button
              variant="contained"
              size="small"
              onClick={() => navigate("/jualan-sabun")}
              startIcon={<AddIcon />}
            >
              Input Jualan
            </Button>
          </Stack>
        }
      />

      <ModuleTabs items={JUALAN_TABS} />

      {/* Filters */}
      <Card sx={{ mb: 3, mt: 2 }}>
        <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
          <Grid container spacing={2}>
            <Grid item xs={6} sm={isAdmin ? 2.5 : 4}>
              <TextField
                select
                label="Bulan"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(parseInt(e.target.value, 10))}
              >
                <MenuItem value={0}>Semua Bulan</MenuItem>
                {MONTHS.map((m) => (
                  <MenuItem key={m.value} value={m.value}>
                    {m.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={6} sm={isAdmin ? 2.5 : 4}>
              <TextField
                select
                label="Minggu"
                value={selectedWeek}
                onChange={(e) => setSelectedWeek(parseInt(e.target.value, 10))}
              >
                <MenuItem value={0}>Semua Minggu</MenuItem>
                {WEEKS.map((w) => (
                  <MenuItem key={w.value} value={w.value}>
                    {w.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            {isAdmin && (
              <Grid item xs={12} sm={3.5}>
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
            <Grid item xs={12} sm={isAdmin ? 3.5 : 4}>
              <TextField
                label="Cari"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari nama anggota, jumlah..."
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={4}>
          <StatCard
            label="Jumlah Rekod"
            value={totalRecords}
            icon={<RecordIcon fontSize="small" />}
          />
        </Grid>
        <Grid item xs={6} sm={4}>
          <StatCard
            label="Jumlah Kutipan (RM)"
            value={`RM ${grandTotal.toLocaleString()}`}
            icon={<TotalIcon fontSize="small" />}
            color="#0F6E4F"
            softBg="#E6F4EE"
          />
        </Grid>
        <Grid item xs={6} sm={4}>
          <StatCard
            label="Jumlah Bayar"
            value={`${totalPaid} orang`}
            icon={<PaidIcon fontSize="small" />}
            color="#1A6DB5"
            softBg="#E8F1FA"
          />
        </Grid>
      </Grid>

      {error && (
        <Typography color="error" variant="body2" sx={{ mb: 2 }}>
          {error}
        </Typography>
      )}

      {/* Records Table */}
      <Card sx={{ mb: 3, overflow: "hidden" }}>
        <CardContent sx={{ pb: 1 }}>
          <Typography variant="h6">Daftar Rekod Jualan</Typography>
        </CardContent>
        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 5 }}>
            <CircularProgress size={28} />
          </Box>
        ) : filteredRecords.length === 0 ? (
          <Box sx={{ p: 3 }}>
            <EmptyState
              icon={<RecordIcon fontSize="large" />}
              title="Tiada rekod dijumpai"
              description="Belum ada rekod jualan disimpan untuk tapisan ini."
              action={
                <Button variant="contained" size="small" onClick={() => navigate("/jualan-sabun")}>
                  Isi Jualan Sekarang
                </Button>
              }
            />
          </Box>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Tarikh Kemaskini</TableCell>
                  <TableCell>Bulan / Tahun</TableCell>
                  <TableCell>Minggu</TableCell>
                  <TableCell align="right">Jumlah (RM)</TableCell>
                  <TableCell align="center">Bayar</TableCell>
                  <TableCell align="center">Status</TableCell>
                  <TableCell align="center">Perincian</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredRecords.map((record) => (
                  <TableRow
                    key={record.id}
                    hover
                    sx={{ cursor: "pointer" }}
                    onClick={() => setDetailRecord(record)}
                  >
                    <TableCell>{formatDate(record.recordDate || record.created_at)}</TableCell>
                    <TableCell>
                      {MONTHS.find((m) => m.value === Number(record.month))?.label} {record.year}
                    </TableCell>
                    <TableCell>Minggu {record.week}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>
                      RM {Number(record.totalAmount || 0).toLocaleString()}
                    </TableCell>
                    <TableCell align="center">
                      {record.paidMembers}/{record.totalMembers}
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={getStatusText(record.status)}
                        color={getStatusColor(record.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Tooltip title="Lihat Perincian">
                        <IconButton size="small">
                          <ViewIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>

      {/* Record Breakdown Dialog */}
      <Dialog
        open={Boolean(detailRecord)}
        onClose={() => setDetailRecord(null)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          Perincian — Minggu {detailRecord?.week},{" "}
          {MONTHS.find((m) => m.value === Number(detailRecord?.month))?.label}{" "}
          {detailRecord?.year}
        </DialogTitle>
        <Divider />
        <DialogContent>
          {detailGrouped.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              Tiada perincian anggota direkodkan.
            </Typography>
          ) : (
            <Stack spacing={2}>
              {detailGrouped.map((grp) => (
                <Box
                  key={grp.folderId}
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    border: "1px solid",
                    borderColor: "divider",
                  }}
                >
                  <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                      📁 {grp.folderLabel}
                    </Typography>
                    <Chip
                      size="small"
                      color="success"
                      label={`RM ${grp.total.toLocaleString()}`}
                    />
                  </Box>
                  <Stack spacing={0.5}>
                    {grp.items.map((item, idx) => (
                      <Box
                        key={item.id || `${grp.folderId}-${idx}`}
                        sx={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem" }}
                      >
                        <span>
                          {idx + 1}. {item.memberName || item.ahli?.name || "Anggota"}
                        </span>
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 600,
                            color: Number(item.amount) > 0 ? "success.main" : "text.secondary",
                          }}
                        >
                          {Number(item.amount) > 0 ? `RM ${Number(item.amount).toLocaleString()}` : "Belum"}
                        </Typography>
                      </Box>
                    ))}
                  </Stack>
                </Box>
              ))}
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailRecord(null)}>Tutup</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default JualanSabunList;
