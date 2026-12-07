import mongoose from 'mongoose';

const educationSchema = new mongoose.Schema(
  {
    institution: { type: String, required: true, trim: true, maxlength: 150 },
    degree: { type: String, required: true, trim: true, maxlength: 150 },
    fieldOfStudy: { type: String, default: '', trim: true, maxlength: 150 },
    startDate: { type: String, default: '', trim: true, maxlength: 30 },
    endDate: { type: String, default: '', trim: true, maxlength: 30 },
    gpaOrGrade: { type: String, default: '', trim: true, maxlength: 50 },
    description: { type: String, default: '', trim: true, maxlength: 1000 },
  },
  { _id: true },
);

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    role: { type: String, default: '', trim: true, maxlength: 100 },
    technologies: { type: [String], default: [] },
    startDate: { type: String, default: '', trim: true, maxlength: 30 },
    endDate: { type: String, default: '', trim: true, maxlength: 30 },
    description: { type: String, default: '', trim: true, maxlength: 2000 },
    url: { type: String, default: '', trim: true, maxlength: 300 },
  },
  { _id: true },
);

const experienceSchema = new mongoose.Schema(
  {
    jobTitle: { type: String, required: true, trim: true, maxlength: 150 },
    company: { type: String, required: true, trim: true, maxlength: 150 },
    location: { type: String, default: '', trim: true, maxlength: 120 },
    startDate: { type: String, default: '', trim: true, maxlength: 30 },
    endDate: { type: String, default: '', trim: true, maxlength: 30 },
    isCurrent: { type: Boolean, default: false },
    description: { type: String, default: '', trim: true, maxlength: 2500 },
  },
  { _id: true },
);

const certificationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 180 },
    issuer: { type: String, default: '', trim: true, maxlength: 150 },
    issueDate: { type: String, default: '', trim: true, maxlength: 30 },
    credentialId: { type: String, default: '', trim: true, maxlength: 100 },
  },
  { _id: true },
);

const cvSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'CV title is required'],
      trim: true,
      maxlength: 120,
      default: 'Untitled CV',
    },
    personalInfo: {
      fullName: { type: String, default: '', trim: true, maxlength: 120 },
      email: { type: String, default: '', trim: true, maxlength: 150 },
      phone: { type: String, default: '', trim: true, maxlength: 40 },
      location: { type: String, default: '', trim: true, maxlength: 120 },
      linkedin: { type: String, default: '', trim: true, maxlength: 250 },
      github: { type: String, default: '', trim: true, maxlength: 250 },
      portfolio: { type: String, default: '', trim: true, maxlength: 250 },
    },
    summary: {
      type: String,
      default: '',
      trim: true,
      maxlength: 2000,
    },
    education: {
      type: [educationSchema],
      default: [],
    },
    skills: {
      type: [String],
      default: [],
    },
    projects: {
      type: [projectSchema],
      default: [],
    },
    experience: {
      type: [experienceSchema],
      default: [],
    },
    certifications: {
      type: [certificationSchema],
      default: [],
    },
    lastAtsScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

export const CV = mongoose.model('CV', cvSchema);
