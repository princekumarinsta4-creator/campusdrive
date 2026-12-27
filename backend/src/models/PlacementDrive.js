const mongoose = require('mongoose');

const placementDriveSchema = new mongoose.Schema(
  {
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CompanyProfile',
      required: true,
      index: true,
    },
    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Role title is required'],
      trim: true,
      maxlength: 140,
    },
    jobType: {
      type: String,
      enum: ['full_time', 'internship'],
      default: 'full_time',
      index: true,
    },
    packageLpa: {
      type: Number,
      default: 0,
      min: 0,
    },
    stipendMonthly: {
      type: Number,
      default: 0,
      min: 0,
    },
    location: {
      type: String,
      trim: true,
      required: true,
    },
    workMode: {
      type: String,
      enum: ['onsite', 'hybrid', 'remote'],
      default: 'hybrid',
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2500,
    },
    requirements: {
      type: [String],
      default: [],
    },
    eligibility: {
      minCgpa: { type: Number, default: 6.0, min: 0, max: 10 },
      maxBacklogs: { type: Number, default: 0, min: 0, max: 20 },
      allowedDepartments: { type: [String], default: [] },
      graduationYear: { type: Number, default: null },
    },
    requireResume: {
      type: Boolean,
      default: false,
    },
    driveDate: {
      type: Date,
      required: true,
      index: true,
    },
    applicationDeadline: {
      type: Date,
      required: true,
    },
    openPositions: {
      type: Number,
      default: 1,
      min: 1,
    },
    rounds: {
      type: [String],
      default: ['Online Assessment', 'Technical Interview', 'HR Interview'],
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'closed'],
      default: 'pending',
      index: true,
    },
    approvalNote: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

placementDriveSchema.index({ status: 1, driveDate: 1 });

module.exports = mongoose.model('PlacementDrive', placementDriveSchema);
