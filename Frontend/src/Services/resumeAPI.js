import { apiClient as axiosInstance, formatApiError } from "./apiClient";

const getAllResumeData = async () => {
  try {
    const response = await axiosInstance.get("resumes/getAllResume");
    return response.data;
  } catch (error) {
    throw new Error(formatApiError(error));
  }
};

const deleteThisResume = async (resumeId) => {
  try {
    const response = await axiosInstance.delete(`resumes/removeResume?id=${resumeId}`);
    return response.data;
  } catch (error) {
    throw new Error(formatApiError(error));
  }
};

const getResumeData = async (resumeId) => {
  try {
    const response = await axiosInstance.get(`resumes/getResume?id=${resumeId}`);
    return response.data;
  } catch (error) {
    throw new Error(formatApiError(error));
  }
};

const updateThisResume = async (resumeId, data) => {
  try {
    const response = await axiosInstance.put(`resumes/updateResume?id=${resumeId}`, data);
    return response.data;
  } catch (error) {
    throw new Error(formatApiError(error));
  }
};

const createNewResume = async (data) => {
  try {
    const response = await axiosInstance.post("resumes/createResume", data);
    return response.data;
  } catch (error) {
    throw new Error(formatApiError(error));
  }
};

const matchATS = async (resumeId, jobDescription) => {
  try {
    const response = await axiosInstance.post("resumes/match-ats", {
      resumeId,
      jobDescription,
    });
    return response.data;
  } catch (error) {
    throw new Error(formatApiError(error));
  }
};

const runSkillGapAnalysis = async (resumeId, targetRole) => {
  try {
    const response = await axiosInstance.post("resumes/skill-gap-analysis", {
      resumeId,
      targetRole,
    });
    return response.data;
  } catch (error) {
    throw new Error(formatApiError(error));
  }
};

const getSkillGapAnalysis = async (resumeId) => {
  try {
    const response = await axiosInstance.get(`resumes/get-skill-gap-analysis?id=${resumeId}`);
    return response.data;
  } catch (error) {
    throw new Error(formatApiError(error));
  }
};

const runResumeHeatmap = async (resumeId) => {
  try {
    const response = await axiosInstance.post("resumes/resume-heatmap", {
      resumeId,
    });
    return response.data;
  } catch (error) {
    throw new Error(formatApiError(error));
  }
};

const getResumeHeatmap = async (resumeId) => {
  try {
    const response = await axiosInstance.get(`resumes/get-resume-heatmap?id=${resumeId}`);
    return response.data;
  } catch (error) {
    throw new Error(formatApiError(error));
  }
};

const runQuantificationEngine = async (resumeId, bulletPoints) => {
  try {
    const response = await axiosInstance.post("resumes/quantification-engine", {
      resumeId,
      bulletPoints,
    });
    return response.data;
  } catch (error) {
    throw new Error(formatApiError(error));
  }
};

const getQuantificationEngine = async (resumeId) => {
  try {
    const response = await axiosInstance.get(`resumes/get-quantification-engine?id=${resumeId}`);
    return response.data;
  } catch (error) {
    throw new Error(formatApiError(error));
  }
};

const runCareerPathPrediction = async (resumeId) => {
  try {
    const response = await axiosInstance.post("resumes/career-path-prediction", {
      resumeId,
    });
    return response.data;
  } catch (error) {
    throw new Error(formatApiError(error));
  }
};

const getCareerPathPrediction = async (resumeId) => {
  try {
    const response = await axiosInstance.get(`resumes/get-career-path-prediction?id=${resumeId}`);
    return response.data;
  } catch (error) {
    throw new Error(formatApiError(error));
  }
};

const runIntegrityGuardian = async (resumeId) => {
  try {
    const response = await axiosInstance.post("resumes/integrity-guardian", {
      resumeId,
    });
    return response.data;
  } catch (error) {
    throw new Error(formatApiError(error));
  }
};

const getIntegrityGuardian = async (resumeId) => {
  try {
    const response = await axiosInstance.get(`resumes/get-integrity-guardian?id=${resumeId}`);
    return response.data;
  } catch (error) {
    throw new Error(formatApiError(error));
  }
};

const runRAGTailoring = async (resumeId, jobDescription) => {
  try {
    const response = await axiosInstance.post("resumes/rag-tailoring", {
      resumeId,
      jobDescription,
    });
    return response.data;
  } catch (error) {
    throw new Error(formatApiError(error));
  }
};

const getRAGTailoring = async (resumeId) => {
  try {
    const response = await axiosInstance.get(`resumes/get-rag-tailoring?id=${resumeId}`);
    return response.data;
  } catch (error) {
    throw new Error(formatApiError(error));
  }
};

export {
  getAllResumeData,
  deleteThisResume,
  getResumeData,
  updateThisResume,
  createNewResume,
  matchATS,
  runSkillGapAnalysis,
  getSkillGapAnalysis,
  runResumeHeatmap,
  getResumeHeatmap,
  runQuantificationEngine,
  getQuantificationEngine,
  runCareerPathPrediction,
  getCareerPathPrediction,
  runIntegrityGuardian,
  getIntegrityGuardian,
  runRAGTailoring,
  getRAGTailoring,
};
