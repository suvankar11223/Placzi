import { Router } from "express";
import {
  start,
  createResume,
  getALLResume,
  getResume,
  updateResume,
  removeResume,
  matchATS,
  getATSMatcher,
  skillGapAnalysis,
  resumeHeatmap,
  getSkillGapAnalysis,
  getResumeHeatmap,
  // Advanced AI Features
  ragTailoring,
  getRAGTailoring,
  quantificationEngine,
  getQuantificationEngine,
  careerPathPrediction,
  getCareerPathPrediction,
  integrityGuardian,
  getIntegrityGuardian,
} from "../controller/resume.controller.js";
import { isUserAvailable, requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/", start);
router.post("/createResume", isUserAvailable, requireAuth, createResume);
router.get("/getAllResume", isUserAvailable, requireAuth, getALLResume);
router.get("/getResume", isUserAvailable, requireAuth, getResume);
router.put("/updateResume", isUserAvailable, requireAuth, updateResume);
router.delete("/removeResume", isUserAvailable, requireAuth, removeResume);
router.post("/match-ats", isUserAvailable, requireAuth, matchATS);
router.get("/get-ats-matcher", isUserAvailable, requireAuth, getATSMatcher);
router.post("/skill-gap-analysis", isUserAvailable, requireAuth, skillGapAnalysis);
router.post("/resume-heatmap", isUserAvailable, requireAuth, resumeHeatmap);
router.get("/get-skill-gap-analysis", isUserAvailable, requireAuth, getSkillGapAnalysis);
router.get("/get-resume-heatmap", isUserAvailable, requireAuth, getResumeHeatmap);
// Advanced AI Features
router.post("/rag-tailoring", isUserAvailable, requireAuth, ragTailoring);
router.get("/get-rag-tailoring", isUserAvailable, requireAuth, getRAGTailoring);
router.post("/quantification-engine", isUserAvailable, requireAuth, quantificationEngine);
router.get("/get-quantification-engine", isUserAvailable, requireAuth, getQuantificationEngine);
router.post("/career-path-prediction", isUserAvailable, requireAuth, careerPathPrediction);
router.get("/get-career-path-prediction", isUserAvailable, requireAuth, getCareerPathPrediction);
router.post("/integrity-guardian", isUserAvailable, requireAuth, integrityGuardian);
router.get("/get-integrity-guardian", isUserAvailable, requireAuth, getIntegrityGuardian);

export default router;
