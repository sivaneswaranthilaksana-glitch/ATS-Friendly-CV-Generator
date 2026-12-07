import { Router } from 'express';
import {
  createCv,
  deleteCv,
  duplicateCv,
  getCvById,
  listCvs,
  updateCv,
} from '../controllers/cvController.js';
import { exportDocx, exportPdf } from '../controllers/exportController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/', listCvs);
router.post('/', createCv);
router.get('/:id', getCvById);
router.put('/:id', updateCv);
router.delete('/:id', deleteCv);
router.post('/:id/duplicate', duplicateCv);
router.get('/:id/export/pdf', exportPdf);
router.get('/:id/export/docx', exportDocx);

export default router;
