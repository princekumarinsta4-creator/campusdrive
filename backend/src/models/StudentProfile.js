const mongoose = require('mongoose');

const DEPARTMENTS = ['CSE', 'IT', 'ECE', 'EEE', 'ME', 'CE', 'AI/DS', 'MBA'];

const studentProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    rollNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    department: {
      type: String,
      enum: DEPARTMENTS,
      required: true,
      index: true,
    },
    graduationYear: {
      type: Number,
      required: true,
      min: 2024,
      max: 2032,
      index: true,
    },
    cgpa: {
      type: Number,
      required: true,
      min: 0,
      max: 10,
      default: 0,
    },
    activeBacklogs: {
      type: Number,
      default: 0,
      min: 0,
      max: 20,
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    skills: {
      type: [String],
      default: [],
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 600,
      default: '',
    },
    linkedinUrl: {
      type: String,
      trim: true,
      default: '',
    },
    githubUrl: {
      type: String,
      trim: true,
      default: '',
    },
    portfolioUrl: {
      type: String,
      trim: true,
      default: '',
    },
    resume: {
      originalName: { type: String, default: '' },
      storedName: { type: String, default: '' },
      mimeType: { type: String, default: '' },
      size: { type: Number, default: 0 },
      uploadedAt: { type: Date, default: null },
    },
    isPlaced: {
      type: Boolean,
      default: false,
      index: true,
    },
    placedCompany: {
      type: String,
      default: '',
    },
    placedRole: {
      type: String,
      default: '',
    },
    placedPackageLpa: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

studentProfileSchema.statics.DEPARTMENTS = DEPARTMENTS;

module.exports = mongoose.model('StudentProfile', studentProfileSchema);
