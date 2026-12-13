import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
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
  InputAdornment,
  LinearProgress,
  MenuItem,
  Snackbar,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  Add as AddIcon,
  ContentCopy as CopyIcon,
  DeleteOutline as DeleteIcon,
  EditOutlined as EditIcon,
  Groups as GroupsIcon,
  ManageAccounts as LeaderIcon,
  PaymentsOutlined as TotalIcon,
  CheckCircleOutline as PaidIcon,
  Save as SaveIcon,
  Search as SearchIcon,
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

const QUICK_AMOUNTS = [50, 100];

export default function JualanSabunMinimal() {
  const currentUser = getStoredUser();
  const now = new Date();

  const [month, setMonth] = useState(now.getMonth() + 1);
  const [week, setWeek] = useState(Math.min(4, Math.ceil(now.getDate() / 7)));
  const [year, setYear] = useState(now.getFullYear());

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isAdmin, setIsAdmin] = useState(currentUser?.role === "admin");
  const [groups, setGroups] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [amounts, setAmounts] = useState({});

  const [selectedGroupFilter, setSelectedGroupFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Member Add/Edit Dialog
  const [memberDialog, setMemberDialog] = useState({
    open: false,
    folderId: null,
    folderLabel: "",
    memberId: null,
    name: "",
  });

  // Assign Leader Dialog (Admin)
  const [leaderDialog, setLeaderDialog] = useState({
    open: false,
    folderId: null,
    folderLabel: "",
    leaderUserId: "",
    leaderName: "",
  });

  // WhatsApp Preview Dialog
  const [waDialogOpen, setWaDialogOpen] = useState(false);

  const [toast, setToast] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const showToast = (message, severity = "success") => {
    setToast({ open: true, message, severity });
  };

  const fetchAll = useCallback(async () => {
    const kumpulanRes = await apiFetch("/jualan/kumpulan");
    const fetchedGroups = kumpulanRes?.data || [];
    const adminFlag = Boolean(kumpulanRes?.isAdmin);

    let users = [];
    if (adminFlag) {
      try {
        const usersRes = await apiFetch("/jualan/users");
        users = usersRes?.data || [];
      } catch {
        // ignore if user fetch fails
      }
    }

    const recordRes = await apiFetch(`/jualan/records/${month}/${week}/${year}`);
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

    return { fetchedGroups, adminFlag, users, nextAmounts };
  }, [month, week, year]);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const { fetchedGroups, adminFlag, users, nextAmounts } = await fetchAll();
      setIsAdmin(adminFlag);
      setGroups(fetchedGroups);
      if (adminFlag) setUsersList(users);
      setAmounts(nextAmounts);
    } catch (err) {
      showToast(err.message || "Gagal memuatkan data jualan sabun", "error");
    } finally {
      setLoading(false);
    }
  }, [fetchAll]);

  useEffect(() => {
    let active = true;
    fetchAll()
      .then(({ fetchedGroups, adminFlag, users, nextAmounts }) => {
        if (!active) return;
        setIsAdmin(adminFlag);
        setGroups(fetchedGroups);
        if (adminFlag) setUsersList(users);
        setAmounts(nextAmounts);
      })
      .catch((err) => {
        if (active) showToast(err.message || "Gagal memuatkan data jualan sabun", "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchAll]);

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
    let totalAmount = 0;
    let totalMembers = 0;
    let paidMembers = 0;
    visibleGroups.forEach((g) => {
      (g.members || []).forEach((m) => {
        totalMembers += 1;
        const amt = Number(amounts[m.id] || 0);
        totalAmount += amt;
        if (amt > 0) paidMembers += 1;
      });
    });
    return { totalAmount, totalMembers, paidMembers };
  }, [visibleGroups, amounts]);

  const handleAmountChange = (memberId, val) => {
    const num = Math.max(0, Number(val) || 0);
    setAmounts((prev) => ({ ...prev, [memberId]: num }));
  };

  const handleSaveRecords = async () => {
    try {
      setSaving(true);
      const details = [];
      groups.forEach((g) => {
        (g.members || []).forEach((m) => {
          details.push({
            folderId: g.id,
            folderLabel: g.label,
            memberId: m.id,
            memberName: m.name,
            amount: Number(amounts[m.id] || 0),
          });
        });
      });

      await apiFetch("/jualan/records", {
        method: "POST",
        body: JSON.stringify({
          month,
          week,
          year,
          status: "active",
          replaceAll: isAdmin,
          details,
        }),
      });
      showToast("Rekod jualan sabun berjaya disimpan!");
    } catch (err) {
      showToast(err.message || "Gagal menyimpan rekod", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveMember = async () => {
    const { folderId, memberId, name } = memberDialog;
    if (!name.trim()) return;
    try {
      if (memberId) {
        const res = await apiFetch(`/jualan/kumpulan/${folderId}/members/${memberId}`, {
          method: "PUT",
          body: JSON.stringify({ name: name.trim() }),
        });
        setGroups((prev) =>
          prev.map((g) =>
            g.id === folderId
              ? {
                  ...g,
                  members: g.members.map((m) => (m.id === memberId ? res.data : m)),
                }
              : g
          )
        );
        showToast("Nama anggota dikemas kini");
      } else {
        const res = await apiFetch(`/jualan/kumpulan/${folderId}/members`, {
          method: "POST",
          body: JSON.stringify({ name: name.trim() }),
        });
        setGroups((prev) =>
          prev.map((g) =>
            g.id === folderId
              ? { ...g, members: [...(g.members || []), res.data] }
              : g
          )
        );
        showToast("Anggota baru berjaya ditambah");
      }
      setMemberDialog({ open: false, folderId: null, folderLabel: "", memberId: null, name: "" });
    } catch (err) {
      showToast(err.message || "Gagal menyimpan anggota", "error");
    }
  };

  const handleDeleteMember = async (folderId, member) => {
    try {
      await apiFetch(`/jualan/kumpulan/${folderId}/members/${member.id}`, {
        method: "DELETE",
      });
      setGroups((prev) =>
        prev.map((g) =>
          g.id === folderId
            ? { ...g, members: g.members.filter((m) => m.id !== member.id) }
            : g
        )
      );
      showToast(`${member.name} dipadam`);
    } catch (err) {
      showToast(err.message || "Gagal memadam anggota", "error");
    }
  };

  const handleSaveLeader = async () => {
    const { folderId, leaderUserId, leaderName } = leaderDialog;
    try {
      await apiFetch(`/jualan/kumpulan/${folderId}/leader`, {
        method: "PUT",
        body: JSON.stringify({
          leaderUserId: leaderUserId || null,
          leaderName: leaderName.trim(),
        }),
      });
      setLeaderDialog({ open: false, folderId: null, folderLabel: "", leaderUserId: "", leaderName: "" });
      showToast("Ketua kumpulan dikemas kini");
      loadData();
    } catch (err) {
      showToast(err.message || "Gagal mengemas kini ketua", "error");
    }
  };

  const whatsappReportText = useMemo(() => {
    const monthName = MONTHS.find((m) => m.value === month)?.label || month;
    const blocks = visibleGroups.map((g) => {
      const members = g.members || [];
      const gTotal = members.reduce((s, m) => s + Number(amounts[m.id] || 0), 0);
      const rows = members.map((m, idx) => {
        const prefix = idx === 0 ? "👤 " : `${idx + 1}. `;
        const amt = Number(amounts[m.id] || 0);
        return `${prefix}${m.name}${amt > 0 ? ` — RM ${amt}` : ""}`;
      });
      return `*📁 ${g.label} :*\nJUMLAH : ${members.length} Orang\n${rows.join("\n")}\nTotal: RM ${gTotal.toLocaleString()}`;
    });
    return `🧼 *LAPORAN JUALAN SABUN (Minggu ${week}, ${monthName} ${year})*\n\n${blocks.join(
      "\n\n"
    )}\n\n💰 *JUMLAH KESELURUHAN: RM ${stats.totalAmount.toLocaleString()}*`;
  }, [visibleGroups, amounts, month, week, year, stats.totalAmount]);

  const handleCopyWhatsApp = async () => {
    try {
      await navigator.clipboard.writeText(whatsappReportText);
      setWaDialogOpen(false);
      showToast("Laporan WhatsApp berjaya disalin!");
    } catch {
      showToast("Gagal menyalin teks", "error");
    }
  };

  return (
    <Box>
      <PageHeader
        title="Jualan Sabun"
        subtitle={
          isAdmin
            ? "Paparan Admin: semua kumpulan dipaparkan terus ke bawah, atur ketua & urus jualan."
            : "Paparan Ketua Kumpulan: urus anggota & isi rekod jualan kumpulan anda."
        }
        badge={isAdmin ? "Admin • Semua Kumpulan" : "Ketua Kumpulan"}
        actions={
          <Stack direction="row" spacing={1} flexWrap="wrap">
            <Button
              variant="outlined"
              size="small"
              startIcon={<WhatsAppIcon />}
              onClick={() => setWaDialogOpen(true)}
              disabled={visibleGroups.length === 0}
            >
              {isAdmin ? "Salin Semua WA" : "Salin WA"}
            </Button>
            <Button
              variant="contained"
              size="small"
              startIcon={<SaveIcon />}
              onClick={handleSaveRecords}
              disabled={saving || groups.length === 0}
            >
              {saving ? "Menyimpan..." : "Simpan Rekod"}
            </Button>
          </Stack>
        }
      />

      <ModuleTabs items={JUALAN_TABS} />

      {/* Period & Filter Controls */}
      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: 2 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={6} sm={2.5}>
              <TextField
                select
                label="Bulan"
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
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
                value={week}
                onChange={(e) => setWeek(Number(e.target.value))}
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
                value={year}
                onChange={(e) => setYear(Number(e.target.value) || now.getFullYear())}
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

      {/* Summary Stats */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={4}>
          <StatCard
            label="Jumlah Kutipan"
            value={`RM ${stats.totalAmount.toLocaleString()}`}
            icon={<TotalIcon />}
            color="#0F6E4F"
            softBg="#E6F4EE"
          />
        </Grid>
        <Grid item xs={6} sm={4}>
          <StatCard
            label="Anggota Bayar"
            value={`${stats.paidMembers} / ${stats.totalMembers}`}
            icon={<PaidIcon />}
            color="#1A6DB5"
            softBg="#E8F1FA"
          />
        </Grid>
        <Grid item xs={6} sm={4}>
          <StatCard
            label="Kumpulan Dipaparkan"
            value={visibleGroups.length}
            icon={<GroupsIcon />}
            color="#7C4DDB"
            softBg="#F2EDFC"
          />
        </Grid>
      </Grid>

      {/* Main Content: Direct Stacked Kumpulan List (No Tabs) */}
      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress />
        </Box>
      ) : visibleGroups.length === 0 ? (
        <EmptyState
          icon={<GroupsIcon fontSize="large" />}
          title={
            isAdmin
              ? "Tiada kumpulan ditemui"
              : "Anda belum ditetapkan sebagai Ketua Kumpulan"
          }
          description={
            isAdmin
              ? "Cuba tukar tapisan kumpulan atau kata kunci carian."
              : "Sila hubungi Admin untuk menetapkan anda sebagai ketua kepada salah satu kumpulan."
          }
        />
      ) : (
        <Stack spacing={3}>
          {visibleGroups.map((g) => {
            const members = g.members || [];
            const gTotal = members.reduce((s, m) => s + Number(amounts[m.id] || 0), 0);
            const gPaid = members.filter((m) => Number(amounts[m.id] || 0) > 0).length;
            const pct = members.length > 0 ? Math.round((gPaid / members.length) * 100) : 0;

            return (
              <Card key={g.id} sx={{ overflow: "hidden" }}>
                {/* Kumpulan Header */}
                <Box
                  sx={{
                    px: 2.5,
                    py: 2,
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
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                      <Typography variant="h5" sx={{ fontWeight: 700 }}>
                        📁 {g.label} :
                      </Typography>
                      <Chip
                        size="small"
                        label={`JUMLAH : ${members.length} Orang`}
                        color="primary"
                        variant="outlined"
                      />
                      <Chip
                        size="small"
                        label={`RM ${gTotal.toLocaleString()}`}
                        color="success"
                      />
                    </Box>
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>
                      Ketua: <strong>{g.leaderName || "Belum ditetapkan"}</strong>
                      {g.leaderUser?.email ? ` (${g.leaderUser.email})` : ""} • {gPaid}/{members.length} bayar ({pct}%)
                    </Typography>
                  </Box>

                  <Stack direction="row" spacing={1}>
                    {isAdmin && (
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<LeaderIcon fontSize="small" />}
                        onClick={() =>
                          setLeaderDialog({
                            open: true,
                            folderId: g.id,
                            folderLabel: g.label,
                            leaderUserId: g.leaderUserId || "",
                            leaderName: g.leaderName || "",
                          })
                        }
                      >
                        Atur Ketua
                      </Button>
                    )}
                    <Button
                      size="small"
                      variant="contained"
                      startIcon={<AddIcon fontSize="small" />}
                      onClick={() =>
                        setMemberDialog({
                          open: true,
                          folderId: g.id,
                          folderLabel: g.label,
                          memberId: null,
                          name: "",
                        })
                      }
                    >
                      Tambah Anggota
                    </Button>
                  </Stack>
                </Box>

                <LinearProgress variant="determinate" value={pct} sx={{ height: 4, borderRadius: 0 }} />

                {/* Numbered Members List */}
                <Box sx={{ divideY: "1px solid" }}>
                  {members.map((m, idx) => {
                    const amt = Number(amounts[m.id] || 0);
                    const prefix = idx === 0 ? "👤" : `${idx + 1}.`;

                    return (
                      <Box
                        key={m.id}
                        sx={{
                          px: 2.5,
                          py: 1.25,
                          display: "flex",
                          flexDirection: { xs: "column", sm: "row" },
                          alignItems: { xs: "stretch", sm: "center" },
                          justifyContent: "space-between",
                          gap: 1.5,
                          borderBottom: idx < members.length - 1 ? "1px solid" : "none",
                          borderColor: "divider",
                          "&:hover": { bgcolor: "grey.25" },
                        }}
                      >
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, minWidth: 0 }}>
                          <Typography
                            variant="body2"
                            sx={{
                              width: 26,
                              fontWeight: 700,
                              color: idx === 0 ? "primary.main" : "text.secondary",
                              flexShrink: 0,
                            }}
                          >
                            {prefix}
                          </Typography>
                          <Typography variant="body2" sx={{ fontWeight: idx === 0 ? 700 : 500 }} noWrap>
                            {m.name}
                          </Typography>
                          {(idx === 0 || m.isLeader) && (
                            <Chip label="Ketua" size="small" color="primary" sx={{ height: 20, fontSize: "0.68rem" }} />
                          )}
                        </Box>

                        <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                          {QUICK_AMOUNTS.map((qa) => (
                            <Button
                              key={qa}
                              size="small"
                              variant={amt === qa ? "contained" : "outlined"}
                              onClick={() => handleAmountChange(m.id, amt === qa ? 0 : qa)}
                              sx={{ minWidth: 64, px: 1 }}
                            >
                              RM {qa}
                            </Button>
                          ))}
                          <TextField
                            type="number"
                            value={amt}
                            onChange={(e) => handleAmountChange(m.id, e.target.value)}
                            sx={{ width: 105 }}
                            InputProps={{
                              startAdornment: (
                                <InputAdornment position="start">
                                  <Typography variant="caption">RM</Typography>
                                </InputAdornment>
                              ),
                            }}
                            inputProps={{ min: 0 }}
                          />
                          <Tooltip title="Edit Anggota">
                            <IconButton
                              size="small"
                              onClick={() =>
                                setMemberDialog({
                                  open: true,
                                  folderId: g.id,
                                  folderLabel: g.label,
                                  memberId: m.id,
                                  name: m.name,
                                })
                              }
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Hapus Anggota">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleDeleteMember(g.id, m)}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </Box>
                    );
                  })}
                </Box>
              </Card>
            );
          })}
        </Stack>
      )}

      {/* Add / Edit Member Dialog */}
      <Dialog
        open={memberDialog.open}
        onClose={() =>
          setMemberDialog({ open: false, folderId: null, folderLabel: "", memberId: null, name: "" })
        }
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>
          {memberDialog.memberId
            ? `Edit Anggota (${memberDialog.folderLabel})`
            : `Tambah Anggota (${memberDialog.folderLabel})`}
        </DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            sx={{ mt: 1 }}
            label="Nama Anggota"
            placeholder="Contoh: Tuan Ahmad"
            value={memberDialog.name}
            onChange={(e) => setMemberDialog((prev) => ({ ...prev, name: e.target.value }))}
          />
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() =>
              setMemberDialog({ open: false, folderId: null, folderLabel: "", memberId: null, name: "" })
            }
          >
            Batal
          </Button>
          <Button variant="contained" onClick={handleSaveMember} disabled={!memberDialog.name.trim()}>
            Simpan
          </Button>
        </DialogActions>
      </Dialog>

      {/* Admin: Assign Leader Dialog */}
      <Dialog
        open={leaderDialog.open}
        onClose={() =>
          setLeaderDialog({ open: false, folderId: null, folderLabel: "", leaderUserId: "", leaderName: "" })
        }
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Atur Ketua — {leaderDialog.folderLabel}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              select
              label="Pilih Akaun User (Ketua Link)"
              value={leaderDialog.leaderUserId}
              onChange={(e) => {
                const uid = e.target.value;
                const u = usersList.find((x) => Number(x.id) === Number(uid));
                const fullName = u
                  ? [u.firstName, u.lastName].filter(Boolean).join(" ").trim() || u.email
                  : leaderDialog.leaderName;
                setLeaderDialog((prev) => ({
                  ...prev,
                  leaderUserId: uid,
                  leaderName: prev.leaderName || fullName,
                }));
              }}
            >
              <MenuItem value="">— Tiada Akaun Dipautkan —</MenuItem>
              {usersList.map((u) => {
                const label = [u.firstName, u.lastName].filter(Boolean).join(" ").trim() || u.email;
                return (
                  <MenuItem key={u.id} value={u.id}>
                    {label} ({u.email})
                  </MenuItem>
                );
              })}
            </TextField>

            <TextField
              label="Nama Paparan Ketua"
              value={leaderDialog.leaderName}
              onChange={(e) => setLeaderDialog((prev) => ({ ...prev, leaderName: e.target.value }))}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() =>
              setLeaderDialog({ open: false, folderId: null, folderLabel: "", leaderUserId: "", leaderName: "" })
            }
          >
            Batal
          </Button>
          <Button variant="contained" onClick={handleSaveLeader}>
            Simpan Ketua
          </Button>
        </DialogActions>
      </Dialog>

      {/* WhatsApp Preview Dialog */}
      <Dialog open={waDialogOpen} onClose={() => setWaDialogOpen(false)} fullWidth maxWidth="sm">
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
              maxHeight: 360,
              overflowY: "auto",
            }}
          >
            {whatsappReportText}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setWaDialogOpen(false)}>Tutup</Button>
          <Button variant="contained" startIcon={<CopyIcon />} onClick={handleCopyWhatsApp}>
            Salin Teks
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={toast.open}
        autoHideDuration={2600}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={toast.severity} variant="filled" sx={{ borderRadius: 2.5 }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
