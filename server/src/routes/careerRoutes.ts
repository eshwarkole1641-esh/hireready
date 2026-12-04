import { Router } from 'express';
import multer from 'multer';
import { CareerController } from '../controllers/careerController';
import { MAX_PAYLOAD_BYTES } from '../schemas/careerSchemas';

const pdfUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_PAYLOAD_BYTES,
    files: 1,
  },
});

/**
 * Registers all `/api/*` endpoints onto an Express Router instance.
 */
export function createCareerRouter(controller: CareerController): Router {
  const router = Router();

  router.get('/health', controller.health);
  router.post('/discover', controller.discover);
  router.post('/roadmap', controller.roadmap);
  router.post('/agent-coach', controller.agentCoach);
  router.post('/projects', controller.projects);
  router.post('/resume-surgery', pdfUpload.single('resumePdf'), controller.resumeSurgery);
  router.post('/jury/start', controller.juryStart);
  router.post('/jury/evaluate', controller.juryEvaluate);
  router.post('/opportunities', controller.opportunities);
  router.post('/code-audit', controller.codeAudit);
  router.post('/outreach', controller.outreach);

  return router;
}
