const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const JualanSabunRecord = sequelize.define('JualanSabunRecord', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    month: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: 'Month (1-12)'
    },
    week: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: 'Week (1-4)'
    },
    year: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: 'Year (e.g., 2026)'
    },
    totalAmount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0.00,
      field: 'total_amount',
      comment: 'Total sales amount'
    },
    totalMembers: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'total_members',
      comment: 'Total number of members'
    },
    paidMembers: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'paid_members',
      comment: 'Number of paid members'
    },
    recordDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: 'record_date',
      comment: 'Record date'
    },
    status: {
      type: DataTypes.ENUM('active', 'completed'),
      allowNull: false,
      defaultValue: 'active',
      comment: 'Record status'
    }
  }, {
    tableName: 'jualan_sabun_records',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      { fields: ['month', 'week', 'year'], name: 'idx_month_week_year' },
      { fields: ['status'], name: 'idx_status' },
      { fields: ['record_date'], name: 'idx_record_date' }
    ]
  });

  const JualanSabunDetail = sequelize.define('JualanSabunDetail', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    recordId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'record_id',
      comment: 'Reference to main record'
    },
    folderId: {
      type: DataTypes.STRING(20),
      allowNull: false,
      field: 'folder_id',
      comment: 'Folder reference'
    },
    folderLabel: {
      type: DataTypes.STRING(100),
      allowNull: false,
      field: 'folder_label',
      comment: 'Folder name at time of record'
    },
    ahliId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'ahli_id',
      comment: 'Optional legacy reference to ahli table'
    },
    memberId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'member_id',
      comment: 'Reference to jualan_group_members'
    },
    memberName: {
      type: DataTypes.STRING(150),
      allowNull: true,
      field: 'member_name',
      comment: 'Member name snapshot'
    },
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0.00,
      field: 'amount',
      comment: 'Payment amount'
    }
  }, {
    tableName: 'jualan_sabun_details',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      { fields: ['record_id'], name: 'idx_record_id' },
      { fields: ['folder_id'], name: 'idx_folder_id' },
      { fields: ['ahli_id'], name: 'idx_ahli_id' }
    ]
  });

  const Folder = sequelize.define('Folder', {
    id: {
      type: DataTypes.STRING(20),
      primaryKey: true,
      comment: 'Folder ID (K1, K2, etc.)'
    },
    label: {
      type: DataTypes.STRING(100),
      allowNull: false,
      comment: 'Folder display name'
    },
    color: {
      type: DataTypes.STRING(7),
      allowNull: false,
      defaultValue: '#0F6E56',
      comment: 'Folder color code'
    },
    leaderName: {
      type: DataTypes.STRING(150),
      allowNull: true,
      field: 'leader_name',
      comment: 'Display name of the group leader'
    },
    leaderUserId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'leader_user_id',
      comment: 'User ID of the group leader'
    },
    sortOrder: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'sort_order'
    }
  }, {
    tableName: 'folders',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  const JualanGroupMember = sequelize.define('JualanGroupMember', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    folderId: {
      type: DataTypes.STRING(20),
      allowNull: false,
      field: 'folder_id'
    },
    name: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    isLeader: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'is_leader'
    },
    sortOrder: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'sort_order'
    }
  }, {
    tableName: 'jualan_group_members',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      { fields: ['folder_id'], name: 'idx_jgm_folder_id' }
    ]
  });

  JualanSabunRecord.hasMany(JualanSabunDetail, {
    foreignKey: 'recordId',
    as: 'details',
    onDelete: 'CASCADE'
  });

  JualanSabunDetail.belongsTo(JualanSabunRecord, {
    foreignKey: 'recordId',
    as: 'record'
  });

  Folder.hasMany(JualanGroupMember, {
    foreignKey: 'folderId',
    sourceKey: 'id',
    as: 'members',
    onDelete: 'CASCADE'
  });

  JualanGroupMember.belongsTo(Folder, {
    foreignKey: 'folderId',
    targetKey: 'id',
    as: 'folder'
  });

  return {
    JualanSabunRecord,
    JualanSabunDetail,
    Folder,
    JualanGroupMember
  };
};
