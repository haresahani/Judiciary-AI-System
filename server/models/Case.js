const mongoose = require('mongoose');

const caseSchema = new mongoose.Schema({
  caseId: {
    type: String,
    required: false,
    unique: true,
    uppercase: true
  },
  complainant: {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      lowercase: true
    },
    mobile: {
      type: String,
      required: true
    },
    address: {
      type: String,
      required: true
    }
  },
  respondent: {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      lowercase: true
    },
    mobile: {
      type: String,
      required: true
    },
    address: {
      type: String,
      required: true
    }
  },
  disputeType: {
    type: String,
    required: true,
    enum: [
      'CONSUMER_DISPUTE',
      'PROPERTY_DISPUTE',
      'EMPLOYMENT_DISPUTE',
      'CONTRACT_DISPUTE',
      'FAMILY_DISPUTE',
      'FINANCIAL_DISPUTE',
      'OTHER'
    ]
  },
  description: {
    type: String,
    required: true,
    maxlength: 5000
  },
  evidenceFiles: [{
    filename: String,
    originalName: String,
    path: String,
    size: Number,
    mimeType: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  status: {
    type: String,
    enum: ['CREATED', 'AI_ANALYSIS', 'RESPONSE_PENDING', 'UNDER_REVIEW', 'RESOLVED', 'ESCALATED'],
    default: 'CREATED'
  },
  priority: {
    type: String,
    enum: ['LOW', 'MEDIUM', 'HIGH'],
    default: 'MEDIUM'
  },
  /** Higher sorts first in admin queue (HIGH = 3) */
  priorityRank: {
    type: Number,
    default: 2,
    index: true
  },
  adminRemarks: {
    type: String,
    maxlength: 5000
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  reviewedAt: {
    type: Date
  },
  /** Target date for admin review (SLA display) */
  reviewDeadline: {
    type: Date
  },
  decisionHistory: [{
    action: {
      type: String,
      required: true
    },
    remarks: String,
    finalDecisionSnapshot: {
      decision: String,
      reasoning: String
    },
    performedBy: String,
    performedById: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  /** Last resolution: AI only, admin approved AI, or admin override */
  resolutionAuthority: {
    type: String,
    enum: ['NONE', 'AI_ONLY', 'AI_APPROVED_BY_ADMIN', 'ADMIN_OVERRIDE', 'USER_ACCEPTED_AI'],
    default: 'NONE'
  },
  aiAnalysis: {
    summary: String,
    decision: String,
    resolution: {
      type: String,
      enum: ['MEDIATION', 'COMPENSATION', 'REJECT', 'FURTHER_REVIEW']
    },
    confidence: {
      type: Number,
      min: 0,
      max: 100
    },
    analyzedAt: Date
  },
  responses: [{
    respondentName: String,
    response: String,
    evidenceFiles: [{
      filename: String,
      originalName: String,
      path: String,
      size: Number,
      mimeType: String
    }],
    submittedAt: {
      type: Date,
      default: Date.now
    }
  }],
  timeline: [{
    action: String,
    description: String,
    timestamp: {
      type: Date,
      default: Date.now
    },
    performedBy: String
  }],
  finalDecision: {
    decision: String,
    reasoning: String,
    decidedBy: String,
    decidedAt: Date
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Generate case ID + priority rank before saving
caseSchema.pre('save', function(next) {
  if (this.isNew && !this.caseId) {
    const year = new Date().getFullYear();
    const random = Math.floor(100000 + Math.random() * 900000);
    this.caseId = `NYA-${year}-${random}`;
  }
  if (this.isModified('priority') || this.isNew) {
    const ranks = { HIGH: 3, MEDIUM: 2, LOW: 1 };
    this.priorityRank = ranks[this.priority] || 2;
  }
  next();
});

// Add timeline entry method
caseSchema.methods.addTimelineEntry = function(action, description, performedBy) {
  this.timeline.push({
    action,
    description,
    performedBy,
    timestamp: new Date()
  });
  return this.save();
};

module.exports = mongoose.model('Case', caseSchema);
