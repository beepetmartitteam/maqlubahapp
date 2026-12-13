const express = require('express');
const { sequelize, Ahli, User } = require('../models');
const jualanSabun = require('../models/jualanSabun');
const { JualanSabunRecord, JualanSabunDetail, Folder, JualanGroupMember } = jualanSabun(sequelize);
const { authenticateToken } = require('../middleware/auth');
const { KUMPULAN_SEED } = require('../data/kumpulanSeed');

// Setup associations
JualanSabunDetail.belongsTo(Ahli, {
  foreignKey: 'ahliId',
  targetKey: 'id',
  as: 'ahli'
});

Ahli.hasMany(JualanSabunDetail, {
  foreignKey: 'ahliId',
  sourceKey: 'id',
  as: 'jualanDetails'
});

Folder.belongsTo(User, {
  foreignKey: 'leaderUserId',
  as: 'leaderUser'
});

const router = express.Router();

// Apply authentication middleware to all routes
router.use(authenticateToken);

let seedPromise = null;

async function ensureKumpulanSeeded() {
  if (!seedPromise) {
    seedPromise = (async () => {
      await Folder.sync({ alter: true });
      await JualanGroupMember.sync({ alter: true });
      await JualanSabunRecord.sync();
      await JualanSabunDetail.sync({ alter: true });

      const existingK1 = await Folder.findByPk('K1');
      if (!existingK1) {
        for (const grp of KUMPULAN_SEED) {
          await Folder.findOrCreate({
            where: { id: grp.id },
            defaults: {
              id: grp.id,
              label: grp.label,
              color: grp.color,
              leaderName: grp.leaderName,
              sortOrder: grp.sortOrder
            }
          });

          const count = await JualanGroupMember.count({ where: { folderId: grp.id } });
          if (count === 0) {
            await JualanGroupMember.bulkCreate(
              grp.members.map((name, idx) => ({
                folderId: grp.id,
                name,
                isLeader: idx === 0,
                sortOrder: idx + 1
              }))
            );
          }
        }
      }
    })().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}

function isAdminUser(user) {
  return user && user.role === 'admin';
}

function canManageFolder(user, folder) {
  if (!user || !folder) return false;
  if (isAdminUser(user)) return true;
  return folder.leaderUserId != null && Number(folder.leaderUserId) === Number(user.id);
}

// Get Kumpulan list (Admin: all 20; Ketua: only assigned kumpulan)
router.get('/kumpulan', async (req, res) => {
  try {
    await ensureKumpulanSeeded();

    const whereClause = isAdminUser(req.user)
      ? { id: KUMPULAN_SEED.map((g) => g.id) }
      : { leaderUserId: req.user.id };

    const folders = await Folder.findAll({
      where: whereClause,
      include: [
        {
          model: JualanGroupMember,
          as: 'members',
          separate: true,
          order: [['isLeader', 'DESC'], ['sortOrder', 'ASC'], ['id', 'ASC']]
        },
        {
          model: User,
          as: 'leaderUser',
          attributes: ['id', 'email', 'firstName', 'lastName']
        }
      ],
      order: [['sortOrder', 'ASC'], ['id', 'ASC']]
    });

    res.json({
      success: true,
      isAdmin: isAdminUser(req.user),
      data: folders
    });
  } catch (error) {
    console.error('Error fetching kumpulan:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Admin: Get users list for assigning Ketua Kumpulan
router.get('/users', async (req, res) => {
  try {
    if (!isAdminUser(req.user)) {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }
    const users = await User.findAll({
      attributes: ['id', 'email', 'firstName', 'lastName', 'role', 'allowed_menu'],
      order: [['firstName', 'ASC'], ['email', 'ASC']]
    });
    res.json({ success: true, data: users });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Admin: Assign or update Ketua Kumpulan
router.put('/kumpulan/:folderId/leader', async (req, res) => {
  try {
    if (!isAdminUser(req.user)) {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }
    await ensureKumpulanSeeded();

    const { folderId } = req.params;
    const { leaderUserId, leaderName } = req.body;

    const folder = await Folder.findByPk(folderId);
    if (!folder) {
      return res.status(404).json({ success: false, message: 'Kumpulan tidak ditemui' });
    }

    let resolvedName = leaderName !== undefined ? String(leaderName).trim() : folder.leaderName;
    let resolvedUserId = leaderUserId === '' || leaderUserId === null ? null : leaderUserId;

    if (resolvedUserId !== undefined && resolvedUserId !== null) {
      const targetUser = await User.findByPk(resolvedUserId);
      if (!targetUser) {
        return res.status(404).json({ success: false, message: 'User tidak ditemui' });
      }
      if (!resolvedName) {
        resolvedName = [targetUser.firstName, targetUser.lastName].filter(Boolean).join(' ').trim() || targetUser.email;
      }
      // Grant jualan-sabun menu access automatically if restricted
      if (targetUser.allowed_menu && targetUser.allowed_menu !== 'all') {
        const menus = targetUser.allowed_menu.split(',').map((s) => s.trim()).filter(Boolean);
        if (!menus.includes('jualan-sabun')) {
          menus.push('jualan-sabun');
          await targetUser.update({ allowed_menu: menus.join(',') });
        }
      } else if (!targetUser.allowed_menu) {
        await targetUser.update({ allowed_menu: 'jualan-sabun' });
      }
    }

    await folder.update({
      leaderUserId: resolvedUserId !== undefined ? resolvedUserId : folder.leaderUserId,
      leaderName: resolvedName || folder.leaderName
    });

    res.json({ success: true, message: 'Ketua kumpulan dikemas kini', data: folder });
  } catch (error) {
    console.error('Error updating leader:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Add member to Kumpulan (Admin or Ketua of that Kumpulan)
router.post('/kumpulan/:folderId/members', async (req, res) => {
  try {
    await ensureKumpulanSeeded();
    const { folderId } = req.params;
    const { name, isLeader } = req.body;

    if (!name || !String(name).trim()) {
      return res.status(400).json({ success: false, message: 'Nama anggota wajib diisi' });
    }

    const folder = await Folder.findByPk(folderId);
    if (!folder) {
      return res.status(404).json({ success: false, message: 'Kumpulan tidak ditemui' });
    }
    if (!canManageFolder(req.user, folder)) {
      return res.status(403).json({ success: false, message: 'Anda tiada akses ke kumpulan ini' });
    }

    const maxOrder = await JualanGroupMember.max('sortOrder', { where: { folderId } });
    const member = await JualanGroupMember.create({
      folderId,
      name: String(name).trim(),
      isLeader: Boolean(isLeader),
      sortOrder: (Number(maxOrder) || 0) + 1
    });

    res.status(201).json({ success: true, message: 'Anggota ditambah', data: member });
  } catch (error) {
    console.error('Error adding kumpulan member:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Edit member in Kumpulan (Admin or Ketua of that Kumpulan)
router.put('/kumpulan/:folderId/members/:memberId', async (req, res) => {
  try {
    await ensureKumpulanSeeded();
    const { folderId, memberId } = req.params;
    const { name, isLeader } = req.body;

    const folder = await Folder.findByPk(folderId);
    if (!folder) {
      return res.status(404).json({ success: false, message: 'Kumpulan tidak ditemui' });
    }
    if (!canManageFolder(req.user, folder)) {
      return res.status(403).json({ success: false, message: 'Anda tiada akses ke kumpulan ini' });
    }

    const member = await JualanGroupMember.findOne({ where: { id: memberId, folderId } });
    if (!member) {
      return res.status(404).json({ success: false, message: 'Anggota tidak ditemui' });
    }

    const updates = {};
    if (name !== undefined && String(name).trim()) {
      updates.name = String(name).trim();
    }
    if (isLeader !== undefined) {
      updates.isLeader = Boolean(isLeader);
    }

    await member.update(updates);
    res.json({ success: true, message: 'Anggota dikemas kini', data: member });
  } catch (error) {
    console.error('Error updating kumpulan member:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete member from Kumpulan (Admin or Ketua of that Kumpulan)
router.delete('/kumpulan/:folderId/members/:memberId', async (req, res) => {
  try {
    await ensureKumpulanSeeded();
    const { folderId, memberId } = req.params;

    const folder = await Folder.findByPk(folderId);
    if (!folder) {
      return res.status(404).json({ success: false, message: 'Kumpulan tidak ditemui' });
    }
    if (!canManageFolder(req.user, folder)) {
      return res.status(403).json({ success: false, message: 'Anda tiada akses ke kumpulan ini' });
    }

    const deleted = await JualanGroupMember.destroy({ where: { id: memberId, folderId } });
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Anggota tidak ditemui' });
    }

    res.json({ success: true, message: 'Anggota dipadam' });
  } catch (error) {
    console.error('Error deleting kumpulan member:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Initialize jualan sabun tables
router.post('/init-tables', async (req, res) => {
  try {
    seedPromise = null;
    await ensureKumpulanSeeded();
    res.json({ success: true, message: 'Jualan Sabun tables initialized successfully' });
  } catch (error) {
    console.error('Error initializing jualan tables:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get all jualan folders
router.get('/folders', async (req, res) => {
  try {
    await ensureKumpulanSeeded();
    const folders = await Folder.findAll({
      order: [['sortOrder', 'ASC'], ['id', 'ASC']]
    });
    res.json({ success: true, data: folders });
  } catch (error) {
    console.error('Error fetching jualan folders:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Create or update jualan record (supports scoped saving per folderId for Ketua Kumpulan)
router.post('/records', async (req, res) => {
  try {
    await ensureKumpulanSeeded();
    const { month, week, year, status = 'active', details = [] } = req.body;

    if (!Array.isArray(details)) {
      return res.status(400).json({ success: false, message: 'details must be an array' });
    }

    const targetFolderIds = [...new Set(details.map((d) => d.folderId).filter(Boolean))];

    if (!isAdminUser(req.user)) {
      const allowedFolders = await Folder.findAll({ where: { leaderUserId: req.user.id } });
      const allowedIds = new Set(allowedFolders.map((f) => f.id));
      const unauthorized = targetFolderIds.some((fid) => !allowedIds.has(fid));
      if (unauthorized || targetFolderIds.length === 0) {
        return res.status(403).json({ success: false, message: 'Anda hanya boleh menyimpan rekod kumpulan anda sendiri' });
      }
    }

    const result = await sequelize.transaction(async (t) => {
      let record = await JualanSabunRecord.findOne({
        where: { month, week, year },
        transaction: t
      });

      if (!record) {
        record = await JualanSabunRecord.create({
          month,
          week,
          year,
          totalAmount: 0,
          totalMembers: 0,
          paidMembers: 0,
          recordDate: new Date(),
          status
        }, { transaction: t });
      }

      if (isAdminUser(req.user) && req.body.replaceAll !== false && targetFolderIds.length > 1) {
        await JualanSabunDetail.destroy({ where: { recordId: record.id }, transaction: t });
      } else if (targetFolderIds.length > 0) {
        await JualanSabunDetail.destroy({
          where: { recordId: record.id, folderId: targetFolderIds },
          transaction: t
        });
      }

      if (details.length > 0) {
        const detailRecords = details.map((detail) => ({
          recordId: record.id,
          folderId: detail.folderId,
          folderLabel: detail.folderLabel || detail.folderId,
          ahliId: detail.ahliId || null,
          memberId: detail.memberId || null,
          memberName: detail.memberName || null,
          amount: Number(detail.amount) || 0
        }));
        await JualanSabunDetail.bulkCreate(detailRecords, { transaction: t });
      }

      const allDetails = await JualanSabunDetail.findAll({
        where: { recordId: record.id },
        transaction: t
      });

      const totalAmount = allDetails.reduce((s, d) => s + Number(d.amount || 0), 0);
      const totalMembers = allDetails.length;
      const paidMembers = allDetails.filter((d) => Number(d.amount || 0) > 0).length;

      await record.update({
        totalAmount,
        totalMembers,
        paidMembers,
        recordDate: new Date(),
        status
      }, { transaction: t });

      return record;
    });

    res.json({
      success: true,
      recordId: result.id,
      message: 'Rekod jualan berjaya disimpan'
    });
  } catch (error) {
    console.error('Error saving jualan record:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get specific jualan record by month, week, year
router.get('/records/:month/:week/:year', async (req, res) => {
  try {
    await ensureKumpulanSeeded();
    const { month, week, year } = req.params;

    const record = await JualanSabunRecord.findOne({
      where: {
        month: parseInt(month, 10),
        week: parseInt(week, 10),
        year: parseInt(year, 10)
      },
      include: [
        {
          model: JualanSabunDetail,
          as: 'details'
        }
      ]
    });

    if (!record) {
      return res.json({
        success: false,
        message: 'Record not found',
        data: null
      });
    }

    res.json({
      success: true,
      data: record
    });
  } catch (error) {
    console.error('Error fetching jualan record:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get jualan records with filtering (scoped for Ketua Kumpulan)
router.get('/records', async (req, res) => {
  try {
    await ensureKumpulanSeeded();
    const { month, week, year, folderId, limit = 50, offset = 0 } = req.query;

    const whereClause = {};
    if (month && Number(month) > 0) whereClause.month = Number(month);
    if (week && Number(week) > 0) whereClause.week = Number(week);
    if (year && Number(year) > 0) whereClause.year = Number(year);

    let allowedFolderIds = null;
    if (!isAdminUser(req.user)) {
      const myFolders = await Folder.findAll({ where: { leaderUserId: req.user.id } });
      allowedFolderIds = myFolders.map((f) => f.id);
      if (allowedFolderIds.length === 0) {
        return res.json({ success: true, isAdmin: false, data: [] });
      }
    } else if (folderId && folderId !== 'ALL') {
      allowedFolderIds = [folderId];
    }

    const detailWhere = allowedFolderIds ? { folderId: allowedFolderIds } : undefined;

    const records = await JualanSabunRecord.findAll({
      where: whereClause,
      include: [
        {
          model: JualanSabunDetail,
          as: 'details',
          where: detailWhere,
          required: Boolean(detailWhere)
        }
      ],
      order: [
        ['year', 'DESC'],
        ['month', 'DESC'],
        ['week', 'DESC']
      ],
      limit: parseInt(limit, 10),
      offset: parseInt(offset, 10)
    });

    const formatted = records.map((rec) => {
      const plain = rec.get({ plain: true });
      const details = plain.details || [];
      if (allowedFolderIds) {
        plain.totalAmount = details.reduce((s, d) => s + Number(d.amount || 0), 0);
        plain.totalMembers = details.length;
        plain.paidMembers = details.filter((d) => Number(d.amount || 0) > 0).length;
      } else {
        plain.totalAmount = Number(plain.totalAmount || 0);
      }
      return plain;
    });

    res.json({ success: true, isAdmin: isAdminUser(req.user), data: formatted });
  } catch (error) {
    console.error('Error fetching jualan records:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get jualan record details
router.get('/records/:id/details', async (req, res) => {
  try {
    const { id } = req.params;
    const details = await JualanSabunDetail.findAll({
      where: { recordId: id },
      order: [['folderId', 'ASC'], ['memberName', 'ASC']]
    });
    res.json({ success: true, data: details });
  } catch (error) {
    console.error('Error fetching jualan record details:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete jualan record
router.delete('/records/:id', async (req, res) => {
  try {
    if (!isAdminUser(req.user)) {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }
    const { id } = req.params;
    const deletedCount = await JualanSabunRecord.destroy({ where: { id } });

    if (deletedCount > 0) {
      res.json({ success: true, message: 'Jualan record deleted successfully' });
    } else {
      res.status(404).json({ success: false, message: 'Jualan record not found' });
    }
  } catch (error) {
    console.error('Error deleting jualan record:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get jualan statistics
router.get('/statistics', async (req, res) => {
  try {
    const { month, year } = req.query;
    const whereClause = {};
    if (month) whereClause.month = month;
    if (year) whereClause.year = year;

    const stats = await JualanSabunRecord.findAll({
      where: whereClause,
      attributes: [
        [sequelize.fn('COUNT', sequelize.col('id')), 'total_records'],
        [sequelize.fn('SUM', sequelize.col('total_amount')), 'grand_total'],
        [sequelize.fn('SUM', sequelize.col('paid_members')), 'total_paid'],
        [sequelize.fn('AVG', sequelize.col('total_amount')), 'average_amount'],
        [sequelize.fn('MAX', sequelize.col('total_amount')), 'highest_amount']
      ],
      raw: true
    });

    res.json({ success: true, data: stats[0] });
  } catch (error) {
    console.error('Error fetching jualan statistics:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Health check for jualan sabun
router.get('/health', async (req, res) => {
  try {
    const recordCount = await JualanSabunRecord.count();
    const folderCount = await Folder.count();
    res.json({
      status: 'OK',
      service: 'Jualan Sabun API',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      database: { records: recordCount, folders: folderCount, connected: true }
    });
  } catch (error) {
    console.error('Jualan Sabun health check error:', error);
    res.status(500).json({ status: 'ERROR', error: error.message });
  }
});

module.exports = router;
