const mongoose = require('mongoose');

const historyEntrySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['applied', 'shortlisted', 'interview', 'selected', 'rejected', 'withdrawn'],
      required: true,
    },
    note: { type: String, default: '' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    drive: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PlacementDrive',
      required: true,
      index: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    studentProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'StudentProfile',
      required: true,
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CompanyProfile',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['applied', 'shortlisted', 'interview', 'selected', 'rejected', 'withdrawn'],
      default: 'applied',
      index: true,
    },
    coverNote: {
      type: String,
      trim: true,
      maxlength: 800,
      default: '',
    },
    currentRound: {
      type: String,
      trim: true,
      default: 'Application Review',
    },
    interviewDate: {
      type: Date,
      default: null,
    },
    interviewLink: {
      type: String,
      trim: true,
      default: '',
    },
    interviewNotes: {
      type: String,
      trim: true,
      default: '',
    },
    offerPackageLpa: {
      type: Number,
      default: 0,
    },
    history: {
      type: [historyEntrySchema],
      default: [],
    },
  },
  { timestamps: true }
);

applicationSchema.index({ drive: 1, student: 1 }, { unique: true });

module.exports = mongoose.model('Application', applicationSchema);
