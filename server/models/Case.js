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

// Generate case ID before saving
caseSchema.pre('save', function(next) {
  if (this.isNew && !this.caseId) {
    const year = new Date().getFullYear();
    const random = Math.floor(100000 + Math.random() * 900000);
    this.caseId = `NYA-${year}-${random}`;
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
