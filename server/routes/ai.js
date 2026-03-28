const express = require('express');
const Case = require('../models/Case');
const { auth } = require('../middleware/auth');
const { analyzeCase, isOpenAIConfigured } = require('../services/aiService');

const router = express.Router();

// @route   POST /api/ai/analyze-case
// @desc    Re-run AI analysis (e.g. if case was created before integration)
router.post('/analyze-case', auth, async (req, res) => {
  try {
    const { caseId } = req.body;

    if (!caseId) {
      return res.status(400).json({
        success: false,
        message: 'Case ID is required'
      });
    }

    const caseDoc = await Case.findById(caseId).populate('createdBy', 'name');
    if (!caseDoc) {
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }

    if (caseDoc.createdBy._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const aiAnalysis = await analyzeCase(caseDoc);
    caseDoc.aiAnalysis = aiAnalysis;
    caseDoc.status = 'RESPONSE_PENDING';
    await caseDoc.save();

    await caseDoc.addTimelineEntry('AI_ANALYSIS_COMPLETED', 'AI Level 0 Judge analysis completed', 'AI System');

    res.json({
      success: true,
      message: 'Case analysis completed successfully',
      data: {
        case: caseDoc,
        aiAnalysis
      }
    });
  } catch (error) {
    console.error('AI analysis error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during AI analysis'
    });
  }
});

// @route   GET /api/ai/status
router.get('/status', async (req, res) => {
  try {
    const active = isOpenAIConfigured();

    res.json({
      success: true,
      data: {
        aiService: active ? 'OpenAI API' : 'Mock AI (set OPENAI_API_KEY for live)',
        status: 'operational',
        message: active ? 'AI service uses OpenAI' : 'AI service uses mock responses until OPENAI_API_KEY is set'
      }
    });
  } catch (error) {
    console.error('AI status check error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while checking AI status'
    });
  }
});

module.exports = router;
