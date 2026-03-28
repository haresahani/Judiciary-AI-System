const express = require('express');
const { body, validationResult } = require('express-validator');
const mongoose = require('mongoose');
const Case = require('../models/Case');
const User = require('../models/User');
const { adminAuth } = require('../middleware/auth');

const router = express.Router();
router.use(adminAuth);

function caseListFilter({ status, priority, search }) {
  const filter = {};
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (search && String(search).trim()) {
    const q = String(search).trim();
    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    filter.$or = [
      { caseId: regex },
      { 'complainant.name': regex },
      { 'complainant.email': regex },
      { 'respondent.name': regex },
      { 'respondent.email': regex }
    ];
  }
  return filter;
}

function lastTimelineAt(doc) {
  if (doc.timeline && doc.timeline.length > 0) {
    const last = doc.timeline[doc.timeline.length - 1];
    return last.timestamp || doc.updatedAt;
  }
  return doc.updatedAt || doc.createdAt;
}

// @route   GET /api/admin/cases
router.get('/cases', async (req, res) => {
    try {
      const page = Math.max(1, parseInt(req.query.page, 10) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
      const { status, priority, search } = req.query;

      const filter = caseListFilter({ status, priority, search });

      const [cases, total] = await Promise.all([
        Case.find(filter)
          .sort({ priorityRank: -1, updatedAt: -1 })
          .skip((page - 1) * limit)
          .limit(limit)
          .populate('createdBy', 'name email')
          .populate('assignedTo', 'name email')
          .lean(),
        Case.countDocuments(filter)
      ]);

      const items = cases.map((c) => ({
        _id: c._id,
        caseId: c.caseId,
        complainant: c.complainant,
        respondent: c.respondent,
        status: c.status,
        priority: c.priority,
        disputeType: c.disputeType,
        aiSummary: c.aiAnalysis?.summary || null,
        aiDecision: c.aiAnalysis?.decision || null,
        aiConfidence: c.aiAnalysis?.confidence ?? null,
        assignedTo: c.assignedTo,
        createdBy: c.createdBy,
        reviewDeadline: c.reviewDeadline,
        lastActivityAt: lastTimelineAt(c),
        resolutionAuthority: c.resolutionAuthority,
        updatedAt: c.updatedAt,
        createdAt: c.createdAt
      }));

      return res.json({
        success: true,
        data: {
          cases: items,
          pagination: {
            current: page,
            pages: Math.ceil(total / limit) || 1,
            total
          }
        }
      });
    } catch (e) {
      console.error('Admin list cases:', e);
      return res.status(500).json({ success: false, message: 'Server error while listing cases' });
    }
});

// @route   GET /api/admin/cases/:id
router.get('/cases/:id', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid case id' });
    }

    const caseDoc = await Case.findById(req.params.id)
      .populate('createdBy', 'name email mobile')
      .populate('assignedTo', 'name email');

    if (!caseDoc) {
      return res.status(404).json({ success: false, message: 'Case not found' });
    }

    const plain = caseDoc.toObject();
    plain.lastActivityAt = lastTimelineAt(plain);

    return res.json({
      success: true,
      data: { case: plain }
    });
  } catch (e) {
    console.error('Admin get case:', e);
    return res.status(500).json({ success: false, message: 'Server error while fetching case' });
  }
});

// @route   POST /api/admin/review/:id
router.post(
  '/review/:id',
  [
    body('decision').isIn(['APPROVE_AI', 'OVERRIDE', 'ESCALATE', 'RESOLVE']).withMessage('Invalid decision'),
    body('remarks').optional().trim().isLength({ max: 5000 }),
    body('finalDecision').optional().isObject(),
    body('finalDecision.decision').optional().trim(),
    body('finalDecision.reasoning').optional().trim()
  ],
  async (req, res) => {
    try {
      const errs = validationResult(req);
      if (!errs.isEmpty()) {
        return res.status(400).json({ success: false, message: 'Validation failed', errors: errs.array() });
      }

      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ success: false, message: 'Invalid case id' });
      }

      const { decision, remarks, finalDecision: fdBody } = req.body;
      const caseDoc = await Case.findById(req.params.id);
      if (!caseDoc) {
        return res.status(404).json({ success: false, message: 'Case not found' });
      }

      if (decision === 'OVERRIDE') {
        if (!fdBody || !String(fdBody.decision || '').trim() || !String(fdBody.reasoning || '').trim()) {
          return res.status(400).json({
            success: false,
            message: 'Override requires finalDecision.decision and finalDecision.reasoning'
          });
        }
      }

      if (decision === 'APPROVE_AI') {
        if (!caseDoc.aiAnalysis || !caseDoc.aiAnalysis.decision) {
          return res.status(400).json({ success: false, message: 'No AI decision available to approve' });
        }
      }

      if (decision === 'RESOLVE') {
        if (!fdBody || !String(fdBody.decision || '').trim()) {
          return res.status(400).json({
            success: false,
            message: 'Resolve requires finalDecision.decision (and reasoning recommended)'
          });
        }
      }

      const adminName = req.user.name;
      const adminId = req.user._id;

      if (remarks !== undefined) {
        caseDoc.adminRemarks = remarks || '';
      }

      caseDoc.reviewedAt = new Date();

      if (decision === 'APPROVE_AI') {
        caseDoc.status = 'RESOLVED';
        caseDoc.finalDecision = {
          decision: caseDoc.aiAnalysis.decision,
          reasoning: caseDoc.aiAnalysis.summary || caseDoc.aiAnalysis.decision,
          decidedBy: `${adminName} (Approved AI recommendation)`,
          decidedAt: new Date()
        };
        caseDoc.resolutionAuthority = 'AI_APPROVED_BY_ADMIN';
        caseDoc.decisionHistory.push({
          action: 'APPROVE_AI',
          remarks: remarks || '',
          finalDecisionSnapshot: {
            decision: caseDoc.finalDecision.decision,
            reasoning: caseDoc.finalDecision.reasoning
          },
          performedBy: adminName,
          performedById: adminId
        });
        await caseDoc.addTimelineEntry(
          'ADMIN_APPROVED_AI',
          'Human authority approved AI recommendation.',
          adminName
        );
      } else if (decision === 'OVERRIDE') {
        caseDoc.status = 'RESOLVED';
        caseDoc.finalDecision = {
          decision: fdBody.decision.trim(),
          reasoning: fdBody.reasoning.trim(),
          decidedBy: `${adminName} (Administrative override)`,
          decidedAt: new Date()
        };
        caseDoc.resolutionAuthority = 'ADMIN_OVERRIDE';
        caseDoc.decisionHistory.push({
          action: 'OVERRIDE',
          remarks: remarks || '',
          finalDecisionSnapshot: {
            decision: caseDoc.finalDecision.decision,
            reasoning: caseDoc.finalDecision.reasoning
          },
          performedBy: adminName,
          performedById: adminId
        });
        await caseDoc.addTimelineEntry(
          'ADMIN_OVERRIDE',
          'Human authority overrode AI recommendation.',
          adminName
        );
      } else if (decision === 'ESCALATE') {
        caseDoc.status = 'ESCALATED';
        caseDoc.decisionHistory.push({
          action: 'ESCALATE',
          remarks: remarks || '',
          performedBy: adminName,
          performedById: adminId
        });
        await caseDoc.addTimelineEntry(
          'ADMIN_ESCALATED',
          remarks || 'Case escalated for higher review.',
          adminName
        );
      } else if (decision === 'RESOLVE') {
        caseDoc.status = 'RESOLVED';
        caseDoc.finalDecision = {
          decision: fdBody.decision.trim(),
          reasoning: String(fdBody.reasoning || '').trim() || 'Administrative resolution.',
          decidedBy: adminName,
          decidedAt: new Date()
        };
        caseDoc.resolutionAuthority = 'ADMIN_OVERRIDE';
        caseDoc.decisionHistory.push({
          action: 'RESOLVE',
          remarks: remarks || '',
          finalDecisionSnapshot: {
            decision: caseDoc.finalDecision.decision,
            reasoning: caseDoc.finalDecision.reasoning
          },
          performedBy: adminName,
          performedById: adminId
        });
        await caseDoc.addTimelineEntry(
          'ADMIN_RESOLVED',
          'Case marked resolved by administration.',
          adminName
        );
      }

      const fresh = await Case.findById(caseDoc._id)
        .populate('createdBy', 'name email mobile')
        .populate('assignedTo', 'name email');

      return res.json({
        success: true,
        message: 'Review recorded',
        data: { case: fresh }
      });
    } catch (e) {
      console.error('Admin review:', e);
      return res.status(500).json({ success: false, message: 'Server error while saving review' });
    }
  }
);

// @route   PATCH /api/admin/cases/:id/priority
router.patch(
  '/cases/:id/priority',
  [body('priority').isIn(['LOW', 'MEDIUM', 'HIGH']).withMessage('Invalid priority')],
  async (req, res) => {
    try {
      const errs = validationResult(req);
      if (!errs.isEmpty()) {
        return res.status(400).json({ success: false, errors: errs.array() });
      }
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ success: false, message: 'Invalid case id' });
      }

      const caseDoc = await Case.findById(req.params.id);
      if (!caseDoc) {
        return res.status(404).json({ success: false, message: 'Case not found' });
      }

      caseDoc.priority = req.body.priority;
      const ranks = { HIGH: 3, MEDIUM: 2, LOW: 1 };
      caseDoc.priorityRank = ranks[caseDoc.priority] || 2;

      caseDoc.decisionHistory.push({
        action: 'PRIORITY_SET',
        remarks: `Priority set to ${req.body.priority}`,
        performedBy: req.user.name,
        performedById: req.user._id
      });
      await caseDoc.addTimelineEntry(
        'PRIORITY_UPDATED',
        `Priority updated to ${req.body.priority}.`,
        req.user.name
      );

      return res.json({ success: true, data: { case: caseDoc } });
    } catch (e) {
      console.error('Admin priority:', e);
      return res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// @route   PATCH /api/admin/cases/:id/assign
router.patch(
  '/cases/:id/assign',
  [
    body('assignedTo')
      .optional({ nullable: true })
      .custom((val) => val === undefined || val === null || val === '' || mongoose.Types.ObjectId.isValid(val))
      .withMessage('Invalid assignee')
  ],
  async (req, res) => {
    try {
      const errs = validationResult(req);
      if (!errs.isEmpty()) {
        return res.status(400).json({ success: false, errors: errs.array() });
      }
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ success: false, message: 'Invalid case id' });
      }

      let assignId = req.body.assignedTo;
      if (assignId === '' || assignId === null || assignId === undefined) {
        assignId = null;
      }

      if (assignId) {
        const judge = await User.findOne({ _id: assignId, role: 'ADMIN', isActive: true });
        if (!judge) {
          return res.status(400).json({ success: false, message: 'Assignee must be an active administrator' });
        }
      }

      const caseDoc = await Case.findById(req.params.id);
      if (!caseDoc) {
        return res.status(404).json({ success: false, message: 'Case not found' });
      }

      caseDoc.assignedTo = assignId || null;
      caseDoc.decisionHistory.push({
        action: assignId ? 'ASSIGN' : 'UNASSIGN',
        remarks: assignId ? `Assigned to administrator` : 'Assignment cleared',
        performedBy: req.user.name,
        performedById: req.user._id
      });
      await caseDoc.addTimelineEntry(
        assignId ? 'CASE_ASSIGNED' : 'CASE_UNASSIGNED',
        assignId ? 'Case assigned to a judicial officer.' : 'Case assignment removed.',
        req.user.name
      );

      const fresh = await Case.findById(caseDoc._id).populate('assignedTo', 'name email');
      return res.json({ success: true, data: { case: fresh } });
    } catch (e) {
      console.error('Admin assign:', e);
      return res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// @route   POST /api/admin/bulk-action
router.post(
  '/bulk-action',
  [
    body('caseIds').isArray({ min: 1 }),
    body('caseIds.*').isMongoId(),
    body('action').isIn(['RESOLVE', 'ESCALATE', 'SET_PRIORITY']),
    body('priority').optional().isIn(['LOW', 'MEDIUM', 'HIGH']),
    body('remarks').optional().trim().isLength({ max: 5000 })
  ],
  async (req, res) => {
    try {
      const errs = validationResult(req);
      if (!errs.isEmpty()) {
        return res.status(400).json({ success: false, errors: errs.array() });
      }

      const { caseIds, action, priority, remarks } = req.body;
      const adminName = req.user.name;
      const adminId = req.user._id;

      if (action === 'SET_PRIORITY' && !priority) {
        return res.status(400).json({ success: false, message: 'SET_PRIORITY requires priority' });
      }

      const ranks = { HIGH: 3, MEDIUM: 2, LOW: 1 };
      const updated = [];

      for (const id of caseIds) {
        const caseDoc = await Case.findById(id);
        if (!caseDoc) continue;

        if (action === 'RESOLVE') {
          caseDoc.status = 'RESOLVED';
          caseDoc.reviewedAt = new Date();
          caseDoc.finalDecision = {
            decision: 'Bulk administrative resolution',
            reasoning: remarks || 'Case resolved under bulk administrative processing.',
            decidedBy: adminName,
            decidedAt: new Date()
          };
          caseDoc.resolutionAuthority = 'ADMIN_OVERRIDE';
          caseDoc.decisionHistory.push({
            action: 'BULK_RESOLVE',
            remarks: remarks || '',
            finalDecisionSnapshot: { decision: caseDoc.finalDecision.decision, reasoning: caseDoc.finalDecision.reasoning },
            performedBy: adminName,
            performedById: adminId
          });
          await caseDoc.addTimelineEntry('BULK_RESOLVED', 'Case resolved via bulk action.', adminName);
        } else if (action === 'ESCALATE') {
          caseDoc.status = 'ESCALATED';
          caseDoc.decisionHistory.push({
            action: 'BULK_ESCALATE',
            remarks: remarks || '',
            performedBy: adminName,
            performedById: adminId
          });
          await caseDoc.addTimelineEntry('BULK_ESCALATED', 'Case escalated via bulk action.', adminName);
        } else if (action === 'SET_PRIORITY') {
          caseDoc.priority = priority;
          caseDoc.priorityRank = ranks[priority] || 2;
          caseDoc.decisionHistory.push({
            action: 'BULK_SET_PRIORITY',
            remarks: `Priority ${priority}${remarks ? ` — ${remarks}` : ''}`,
            performedBy: adminName,
            performedById: adminId
          });
          await caseDoc.addTimelineEntry('BULK_PRIORITY', `Bulk priority set to ${priority}.`, adminName);
        }

        updated.push(caseDoc._id.toString());
      }

      return res.json({
        success: true,
        message: `Processed ${updated.length} case(s)`,
        data: { updatedIds: updated }
      });
    } catch (e) {
      console.error('Admin bulk:', e);
      return res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// @route   GET /api/admin/stats
router.get('/stats', async (req, res) => {
  try {
    const [
      total,
      resolved,
      escalated,
      aiApproved,
      adminOverride,
      userAccepted,
      pendingHuman,
      aiOnly
    ] = await Promise.all([
      Case.countDocuments(),
      Case.countDocuments({ status: 'RESOLVED' }),
      Case.countDocuments({ status: 'ESCALATED' }),
      Case.countDocuments({ resolutionAuthority: 'AI_APPROVED_BY_ADMIN' }),
      Case.countDocuments({ resolutionAuthority: 'ADMIN_OVERRIDE' }),
      Case.countDocuments({ resolutionAuthority: 'USER_ACCEPTED_AI' }),
      Case.countDocuments({ status: { $in: ['UNDER_REVIEW', 'ESCALATED', 'AI_ANALYSIS', 'RESPONSE_PENDING'] } }),
      Case.countDocuments({ resolutionAuthority: 'AI_ONLY' })
    ]);

    return res.json({
      success: true,
      data: {
        total,
        resolved,
        escalated,
        pendingHuman,
        resolutionBreakdown: {
          aiApprovedByAdmin: aiApproved,
          adminOverride,
          userAcceptedAI: userAccepted,
          aiOnly
        },
        aiVsHuman: {
          aiInfluenced: aiApproved + userAccepted + aiOnly,
          humanAdministrative: adminOverride
        }
      }
    });
  } catch (e) {
    console.error('Admin stats:', e);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/admin/reports
router.get('/reports', async (req, res) => {
  try {
    let start = req.query.startDate ? new Date(req.query.startDate) : null;
    let end = req.query.endDate ? new Date(req.query.endDate) : null;
    if (start && !Number.isNaN(start.getTime())) start.setHours(0, 0, 0, 0);
    if (end && !Number.isNaN(end.getTime())) end.setHours(23, 59, 59, 999);

    const cases = await Case.find({})
      .select('caseId decisionHistory finalDecision reviewedAt status resolutionAuthority')
      .lean();

    const rows = [];
    for (const c of cases) {
      for (const entry of c.decisionHistory || []) {
        const ts = entry.timestamp ? new Date(entry.timestamp) : null;
        if (start && ts && ts < start) continue;
        if (end && ts && ts > end) continue;
        rows.push({
          caseId: c.caseId,
          caseStatus: c.status,
          action: entry.action,
          remarks: entry.remarks,
          finalDecisionSnapshot: entry.finalDecisionSnapshot,
          performedBy: entry.performedBy,
          timestamp: entry.timestamp
        });
      }
    }

    rows.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    return res.json({ success: true, data: { decisions: rows } });
  } catch (e) {
    console.error('Admin reports:', e);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/admin/admins — assignee picker
router.get('/admins', async (req, res) => {
  try {
    const admins = await User.find({ role: 'ADMIN', isActive: true })
      .select('name email')
      .sort({ name: 1 })
      .lean();

    return res.json({ success: true, data: { admins } });
  } catch (e) {
    console.error('Admin list admins:', e);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
