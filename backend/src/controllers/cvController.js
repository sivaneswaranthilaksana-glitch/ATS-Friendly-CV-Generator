import { CV } from '../models/Cv.js';
import { evaluateAtsReadiness } from '../services/atsService.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { cvPayloadSchema } from '../utils/validators.js';

export async function findOwnedCv(cvId, userId) {
  const cv = await CV.findById(cvId);
  if (!cv) {
    throw new AppError('CV not found', 404);
  }
  if (cv.userId.toString() !== userId.toString()) {
    throw new AppError('You do not have permission to access this CV', 403);
  }
  return cv;
}

export const listCvs = asyncHandler(async (req, res) => {
  const cvs = await CV.find({ userId: req.user._id }).sort({ updatedAt: -1 });
  res.json({
    success: true,
    cvs,
  });
});

export const getCvById = asyncHandler(async (req, res) => {
  const cv = await findOwnedCv(req.params.id, req.user._id);
  res.json({
    success: true,
    cv,
  });
});

export const createCv = asyncHandler(async (req, res) => {
  const data = cvPayloadSchema.parse(req.body);
  const atsResult = evaluateAtsReadiness(data);

  const cv = await CV.create({
    ...data,
    userId: req.user._id,
    lastAtsScore: atsResult.score,
  });

  res.status(201).json({
    success: true,
    cv,
  });
});

export const updateCv = asyncHandler(async (req, res) => {
  const cv = await findOwnedCv(req.params.id, req.user._id);
  const data = cvPayloadSchema.parse(req.body);
  const atsResult = evaluateAtsReadiness(data);

  cv.title = data.title;
  cv.personalInfo = data.personalInfo;
  cv.summary = data.summary;
  cv.education = data.education;
  cv.skills = data.skills;
  cv.projects = data.projects;
  cv.experience = data.experience;
  cv.certifications = data.certifications;
  cv.lastAtsScore = atsResult.score;

  await cv.save();

  res.json({
    success: true,
    cv,
  });
});

export const deleteCv = asyncHandler(async (req, res) => {
  const cv = await findOwnedCv(req.params.id, req.user._id);
  await cv.deleteOne();

  res.json({
    success: true,
    message: 'CV deleted successfully',
  });
});

export const duplicateCv = asyncHandler(async (req, res) => {
  const source = await findOwnedCv(req.params.id, req.user._id);

  const clone = await CV.create({
    userId: req.user._id,
    title: `${source.title} (Copy)`,
    personalInfo: source.personalInfo,
    summary: source.summary,
    education: source.education.map((e) => ({ ...e.toObject(), _id: undefined })),
    skills: [...source.skills],
    projects: source.projects.map((p) => ({ ...p.toObject(), _id: undefined })),
    experience: source.experience.map((ex) => ({ ...ex.toObject(), _id: undefined })),
    certifications: source.certifications.map((c) => ({ ...c.toObject(), _id: undefined })),
    lastAtsScore: source.lastAtsScore,
  });

  res.status(201).json({
    success: true,
    cv: clone,
  });
});
