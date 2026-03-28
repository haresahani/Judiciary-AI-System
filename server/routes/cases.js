const express = require('express');
const { body, validationResult } = require('express-validator');
const Case = require('../models/Case');
const { auth, adminAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');
const router = express.Router();

// @route   POST /api/cases
// @desc    Create a new case
router.post('/', auth, upload.array('evidenceFiles', 5), [
  body('complainant.name').trim().notEmpty().withMessage('Complainant name is required'),
  body('complainant.email').isEmail().withMessage('Valid complainant email is required'),
  body('complainant.mobile').matches(/^[6-9]\d{9}$/).withMessage('Valid complainant mobile is required'),
  body('complainant.address').trim().notEmpty().withMessage('Complainant address is required'),
  body('respondent.name').trim().notEmpty().withMessage('Respondent name is required'),
  body('respondent.email').isEmail().withMessage('Valid respondent email is required'),
  body('respondent.mobile').matches(/^[6-9]\d{9}$/).withMessage('Valid respondent mobile is required'),
  body('respondent.address').trim().notEmpty().withMessage('Respondent address is required'),
  body('disputeType').isIn(['CONSUMER_DISPUTE', 'PROPERTY_DISPUTE', 'EMPLOYMENT_DISPUTE', 'CONTRACT_DISPUTE', 'FAMILY_DISPUTE', 'FINANCIAL_DISPUTE', 'OTHER']).withMessage('Valid dispute type is required'),
  body('description').trim().notEmpty().withMessage('Description is required').isLength({ max: 5000 }).withMessage('Description cannot exceed 5000 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      complainant,
      respondent,
      disputeType,
      description
    } = req.body;

    // Process uploaded files
    const evidenceFiles = req.files ? req.files.map(file => ({
      filename: file.filename,
      originalName: file.originalname,
      path: file.path,
      size: file.size,
      mimeType: file.mimetype
    })) : [];

    // Create new case
    const newCase = new Case({
      caseId: '', // Will be auto-generated
      complainant: JSON.parse(complainant),
      respondent: JSON.parse(respondent),
      disputeType,
      description,
      evidenceFiles,
      createdBy: req.user._id
    });

    await newCase.save();

    // Add initial timeline entry
    await newCase.addTimelineEntry('CASE_CREATED', 'Case filed successfully', req.user.name);

    // Trigger AI analysis (will be handled by AI service)
    newCase.status = 'AI_ANALYSIS';
    await newCase.save();

    res.status(201).json({
      success: true,
      message: 'Case created successfully',
      data: {
        case: newCase
      }
    });
  } catch (error) {
    console.error('Create case error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating case'
    });
  }
});

// @route   GET /api/cases
// @desc    Get all cases for a user
router.get('/', auth, async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const filter = { createdBy: req.user._id };
    
    if (status) {
      filter.status = status;
    }

    const cases = await Case.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('createdBy', 'name email');

    const total = await Case.countDocuments(filter);

    res.json({
      success: true,
      data: {
        cases,
        pagination: {
          current: page,
          pages: Math.ceil(total / limit),
          total
        }
      }
    });
  } catch (error) {
    console.error('Get cases error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching cases'
    });
  }
});

// @route   GET /api/cases/:id
// @desc    Get case details by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const caseDoc = await Case.findById(req.params.id)
      .populate('createdBy', 'name email');

    if (!caseDoc) {
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }

    // Check if user owns the case or is admin
    if (caseDoc.createdBy._id.toString() !== req.user._id.toString() && req.user.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    res.json({
      success: true,
      data: {
        case: caseDoc
      }
    });
  } catch (error) {
    console.error('Get case error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching case'
    });
  }
});

// @route   POST /api/cases/:id/respond
// @desc    Submit response to a case
router.post('/:id/respond', auth, upload.array('evidenceFiles', 3), [
  body('respondentName').trim().notEmpty().withMessage('Respondent name is required'),
  body('response').trim().notEmpty().withMessage('Response is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const caseDoc = await Case.findById(req.params.id);
    if (!caseDoc) {
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }

    // Check if user owns the case
    if (caseDoc.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Check if case is in correct status
    if (caseDoc.status !== 'RESPONSE_PENDING') {
      return res.status(400).json({
        success: false,
        message: 'Case is not accepting responses'
      });
    }

    const { respondentName, response } = req.body;

    // Process uploaded files
    const evidenceFiles = req.files ? req.files.map(file => ({
      filename: file.filename,
      originalName: file.originalname,
      path: file.path,
      size: file.size,
      mimeType: file.mimetype
    })) : [];

    // Add response
    caseDoc.responses.push({
      respondentName,
      response,
      evidenceFiles
    });

    caseDoc.status = 'UNDER_REVIEW';
    await caseDoc.save();

    // Add timeline entry
    await caseDoc.addTimelineEntry('RESPONSE_SUBMITTED', `Response submitted by ${respondentName}`, req.user.name);

    res.json({
      success: true,
      message: 'Response submitted successfully',
      data: {
        case: caseDoc
      }
    });
  } catch (error) {
    console.error('Submit response error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while submitting response'
    });
  }
});

// @route   POST /api/cases/:id/accept
// @desc    Accept AI resolution
router.post('/:id/accept', auth, async (req, res) => {
  try {
    const caseDoc = await Case.findById(req.params.id);
    if (!caseDoc) {
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }

    // Check if user owns the case
    if (caseDoc.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Check if case has AI analysis
    if (!caseDoc.aiAnalysis || !caseDoc.aiAnalysis.decision) {
      return res.status(400).json({
        success: false,
        message: 'No AI analysis available to accept'
      });
    }

    caseDoc.status = 'RESOLVED';
    caseDoc.finalDecision = {
      decision: caseDoc.aiAnalysis.decision,
      reasoning: caseDoc.aiAnalysis.summary,
      decidedBy: 'AI Level 0 Judge',
      decidedAt: new Date()
    };
    await caseDoc.save();

    // Add timeline entry
    await caseDoc.addTimelineEntry('CASE_RESOLVED', 'AI resolution accepted by complainant', req.user.name);

    res.json({
      success: true,
      message: 'AI resolution accepted. Case resolved.',
      data: {
        case: caseDoc
      }
    });
  } catch (error) {
    console.error('Accept resolution error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while accepting resolution'
    });
  }
});

// @route   POST /api/cases/:id/escalate
// @desc    Escalate case to admin
router.post('/:id/escalate', auth, async (req, res) => {
  try {
    const caseDoc = await Case.findById(req.params.id);
    if (!caseDoc) {
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }

    // Check if user owns the case
    if (caseDoc.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    caseDoc.status = 'ESCALATED';
    await caseDoc.save();

    // Add timeline entry
    await caseDoc.addTimelineEntry('CASE_ESCALATED', 'Case escalated to admin review', req.user.name);

    res.json({
      success: true,
      message: 'Case escalated successfully',
      data: {
        case: caseDoc
      }
    });
  } catch (error) {
    console.error('Escalate case error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while escalating case'
    });
  }
});

// @route   GET /api/cases/admin/all
// @desc    Get all cases for admin
router.get('/admin/all', adminAuth, async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const filter = {};
    
    if (status) {
      filter.status = status;
    }

    const cases = await Case.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('createdBy', 'name email');

    const total = await Case.countDocuments(filter);

    res.json({
      success: true,
      data: {
        cases,
        pagination: {
          current: page,
          pages: Math.ceil(total / limit),
          total
        }
      }
    });
  } catch (error) {
    console.error('Get admin cases error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching cases'
    });
  }
});

module.exports = router;
