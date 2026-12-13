const sequelize = require('../config/database');
const User = require('./User');
const Customer = require('./Customer');
const CustomerNote = require('./CustomerNote');
const OAuthUser = require('./OAuthUser');
const jualanSabun = require('./jualanSabun');
const Ahli = require('./ahli');

// Company Management models
const Company = require('./Company');
const Staff = require('./Staff');
const Plan = require('./Plan');
const Report = require('./Report');
const TodoList = require('./TodoList');
const Project = require('./Project');

// Member Management model
const Member = require('./member');

// Define associations
User.hasMany(Customer, {
    foreignKey: 'userId',
    as: 'customers'
});

Customer.belongsTo(User, {
    foreignKey: 'userId',
    as: 'user'
});

User.hasMany(CustomerNote, {
    foreignKey: 'userId',
    as: 'notes'
});

Customer.hasMany(CustomerNote, {
    foreignKey: 'customerId',
    as: 'customerNotes'
});

CustomerNote.belongsTo(Customer, {
    foreignKey: 'customerId',
    as: 'customer'
});

CustomerNote.belongsTo(User, {
    foreignKey: 'userId',
    as: 'user'
});

// OAuthUser associations
User.hasMany(OAuthUser, {
    foreignKey: 'userId',
    as: 'oauthAccounts'
});

OAuthUser.belongsTo(User, {
    foreignKey: 'userId',
    as: 'user'
});

// Register Ahli model with sequelize
const AhliModel = Ahli(sequelize);

// Jualan Sabun models
const jualanSabunModels = jualanSabun(sequelize);
const { JualanSabunRecord, JualanSabunDetail, Folder } = jualanSabunModels;

// Company Management models
const CompanyModel = Company(sequelize);
const StaffModel = Staff(sequelize);
const PlanModel = Plan(sequelize);
const ReportModel = Report(sequelize);
const TodoListModel = TodoList(sequelize);
const ProjectModel = Project(sequelize);

// Member Management model
const MemberModel = Member(sequelize);

// Set up Company Management associations (User included for Member.belongsTo)
const models = {
  User,
  Company: CompanyModel,
  Staff: StaffModel,
  Plan: PlanModel,
  Report: ReportModel,
  TodoList: TodoListModel,
  Project: ProjectModel,
  Member: MemberModel
};

CompanyModel.associate(models);
StaffModel.associate(models);
PlanModel.associate(models);
ReportModel.associate(models);
TodoListModel.associate(models);
ProjectModel.associate(models);

// Set up Member model associations
MemberModel.associate(models);



module.exports = {
    sequelize,
    User,
    Customer,
    CustomerNote,
    OAuthUser,
    Ahli: AhliModel,
    JualanSabunRecord,
    JualanSabunDetail,
    Folder,
    // Company Management models
    Company: CompanyModel,
    Staff: StaffModel,
    Plan: PlanModel,
    Report: ReportModel,
    TodoList: TodoListModel,
    Project: ProjectModel,
    // Member Management model
    Member: MemberModel
};
