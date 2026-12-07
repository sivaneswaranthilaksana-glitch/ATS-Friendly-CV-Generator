import { findOwnedCv } from './cvController.js';
import { generateCvPdfBuffer } from '../services/pdfExportService.js';
import { generateCvDocxBuffer } from '../services/docxExportService.js';
import { asyncHandler } from '../utils/errors.js';

function makeSafeFilename(cv, ext) {
  const raw = (cv.personalInfo?.fullName || cv.title || 'ATS_CV').trim();
  const safe = raw
    .replace(/[^a-zA-Z0-9\s_-]/g, '')
    .replace(/\s+/g, '_')
    .slice(0, 60) || 'ATS_CV';
  return `${safe}_CV.${ext}`;
}

export const exportPdf = asyncHandler(async (req, res) => {
  const cv = await findOwnedCv(req.params.id, req.user._id);
  const buffer = await generateCvPdfBuffer(cv);
  const filename = makeSafeFilename(cv, 'pdf');

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.setHeader('Content-Length', buffer.length);
  res.send(buffer);
});

export const exportDocx = asyncHandler(async (req, res) => {
  const cv = await findOwnedCv(req.params.id, req.user._id);
  const buffer = await generateCvDocxBuffer(cv);
  const filename = makeSafeFilename(cv, 'docx');

  res.setHeader(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  );
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.setHeader('Content-Length', buffer.length);
  res.send(buffer);
});
