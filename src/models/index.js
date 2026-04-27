const { Sequelize, DataTypes } = require("sequelize");
const env = require("../config/env");

const sequelize = new Sequelize(env.db);

const User = sequelize.define(
  "User",
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    passwordHash: { type: DataTypes.STRING, allowNull: false },
    role: {
      type: DataTypes.ENUM("principal", "teacher"),
      allowNull: false,
    },
  },
  { tableName: "users", underscored: true, timestamps: true }
);

const Content = sequelize.define(
  "Content",
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    title: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    subject: { type: DataTypes.STRING, allowNull: false },
    filePath: { type: DataTypes.STRING, allowNull: false },
    fileType: { type: DataTypes.STRING, allowNull: false },
    fileSize: { type: DataTypes.INTEGER, allowNull: false },
    status: {
      type: DataTypes.ENUM("uploaded", "pending", "approved", "rejected"),
      defaultValue: "pending",
      allowNull: false,
    },
    rejectionReason: { type: DataTypes.TEXT, allowNull: true },
    startTime: { type: DataTypes.DATE, allowNull: true },
    endTime: { type: DataTypes.DATE, allowNull: true },
    approvedAt: { type: DataTypes.DATE, allowNull: true },
  },
  { tableName: "contents", underscored: true, timestamps: true }
);

const ContentSlot = sequelize.define(
  "ContentSlot",
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    subject: { type: DataTypes.STRING, allowNull: false, unique: true },
  },
  { tableName: "content_slots", underscored: true, timestamps: true }
);

const ContentSchedule = sequelize.define(
  "ContentSchedule",
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    rotationOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
    duration: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 5 },
  },
  { tableName: "content_schedules", underscored: true, timestamps: true }
);

const BroadcastEvent = sequelize.define(
  "BroadcastEvent",
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    subject: { type: DataTypes.STRING, allowNull: false },
    viewedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  { tableName: "broadcast_events", underscored: true, timestamps: true }
);

User.hasMany(Content, { foreignKey: "uploadedBy", as: "uploadedContents" });
Content.belongsTo(User, { foreignKey: "uploadedBy", as: "uploader" });
Content.belongsTo(User, { foreignKey: "approvedBy", as: "approver" });

ContentSlot.hasMany(ContentSchedule, { foreignKey: "slotId", as: "schedules" });
ContentSchedule.belongsTo(ContentSlot, { foreignKey: "slotId", as: "slot" });
Content.hasOne(ContentSchedule, { foreignKey: "contentId", as: "schedule" });
ContentSchedule.belongsTo(Content, { foreignKey: "contentId", as: "content" });
User.hasMany(BroadcastEvent, { foreignKey: "teacherId", as: "broadcastEvents" });
BroadcastEvent.belongsTo(User, { foreignKey: "teacherId", as: "teacher" });
Content.hasMany(BroadcastEvent, { foreignKey: "contentId", as: "views" });
BroadcastEvent.belongsTo(Content, { foreignKey: "contentId", as: "content" });

module.exports = {
  sequelize,
  User,
  Content,
  ContentSlot,
  ContentSchedule,
  BroadcastEvent,
};
