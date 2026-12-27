const mongoose = require('mongoose');

const companyProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: 120,
    },
    industry: {
      type: String,
      trim: true,
      default: 'Technology',
    },
    website: {
      type: String,
      trim: true,
      default: '',
    },
    location: {
      type: String,
      trim: true,
      default: 'Bengaluru, India',
    },
    companySize: {
      type: String,
      trim: true,
      default: '200–1000',
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    brandColor: {
      type: String,
      default: '#0D9488',
    },
    isVerified: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('CompanyProfile', companyProfileSchema);
