const express = require('express');
const { sequelize, User } = require('../models');
const jualanSabun = require('../models/jualanSabun');
const { Folder } = jualanSabun(sequelize);
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.use(authenticateToken);

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Akses ditolak: hanya Admin dibenarkan',
    });
  }
  return next();
}

router.use(requireAdmin);

const SAFE_USER_ATTRIBUTES = [
  'id',
  'email',
  'firstName',
  'lastName',
  'location',
  'phone',
  'avatarUrl',
  'role',
  'allowed_menu',
  'oauthProvider',
  'created_at',
  'updated_at',
];

function formatUser(user, foldersByUserId = {}) {
  const plain = user.get ? user.get({ plain: true }) : { ...user };
  delete plain.password;
  return {
    ...plain,
    leaderOf: foldersByUserId[plain.id] || [],
  };
}

// GET /api/users — list all users with assigned Kumpulan info
router.get('/', async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: SAFE_USER_ATTRIBUTES,
      order: [['id', 'ASC']],
    });

    const foldersByUserId = {};
    try {
      const folders = await Folder.findAll({
        attributes: ['id', 'label', 'leaderUserId'],
      });
      folders.forEach((f) => {
        if (f.leaderUserId) {
          if (!foldersByUserId[f.leaderUserId]) {
            foldersByUserId[f.leaderUserId] = [];
          }
          foldersByUserId[f.leaderUserId].push({ id: f.id, label: f.label });
        }
      });
    } catch {
      // folders table may not be initialized yet
    }

    res.json({
      success: true,
      data: users.map((u) => formatUser(u, foldersByUserId)),
    });
  } catch (error) {
    console.error('Error listing users:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/users — create a new user
router.post('/', async (req, res) => {
  try {
    const {
      email,
      password,
      firstName,
      lastName,
      location,
      phone,
      role = 'user',
      allowed_menu = 'all',
    } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email dan kata laluan wajib diisi',
      });
    }

    if (String(password).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Kata laluan mestilah sekurang-kurangnya 6 aksara',
      });
    }

    const existing = await User.findOne({ where: { email: String(email).trim() } });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Email sudah didaftarkan',
      });
    }

    const validRole = role === 'admin' ? 'admin' : 'user';
    const user = await User.create({
      email: String(email).trim(),
      password: String(password),
      firstName: firstName ? String(firstName).trim() : null,
      lastName: lastName ? String(lastName).trim() : null,
      location: location ? String(location).trim() : null,
      phone: phone ? String(phone).trim() : null,
      role: validRole,
      allowed_menu: allowed_menu || 'all',
      oauthProvider: 'local',
    });

    res.status(201).json({
      success: true,
      message: 'User berjaya dicipta',
      data: formatUser(user),
    });
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/users/:id — update user profile, role, allowed_menu
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User tidak ditemui' });
    }

    const { firstName, lastName, location, phone, role, allowed_menu } = req.body;

    if (Number(id) === Number(req.user.id) && role && role !== 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Anda tidak boleh menurunkan peranan admin diri sendiri',
      });
    }

    const updates = {};
    if (firstName !== undefined) updates.firstName = firstName;
    if (lastName !== undefined) updates.lastName = lastName;
    if (location !== undefined) updates.location = location;
    if (phone !== undefined) updates.phone = phone;
    if (role !== undefined) updates.role = role === 'admin' ? 'admin' : 'user';
    if (allowed_menu !== undefined) updates.allowed_menu = allowed_menu;

    await user.update(updates);

    res.json({
      success: true,
      message: 'Maklumat user dikemas kini',
      data: formatUser(user),
    });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/users/:id/password — reset user password
router.put('/:id/password', async (req, res) => {
  try {
    const { id } = req.params;
    const { password } = req.body;

    if (!password || String(password).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Kata laluan baru mestilah sekurang-kurangnya 6 aksara',
      });
    }

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User tidak ditemui' });
    }

    user.password = String(password);
    await user.save();

    res.json({
      success: true,
      message: `Kata laluan untuk ${user.email} berjaya ditetapkan semula`,
    });
  } catch (error) {
    console.error('Error resetting user password:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE /api/users/:id — delete a user
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (Number(id) === Number(req.user.id)) {
      return res.status(400).json({
        success: false,
        message: 'Anda tidak boleh memadam akaun anda sendiri',
      });
    }

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User tidak ditemui' });
    }

    await user.destroy();
    res.json({ success: true, message: 'User berjaya dipadam' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
