const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Case = require('../models/Case');
require('dotenv').config();

// Seed data
const seedUsers = [
  {
    name: 'Admin User',
    email: 'admin@nyayaai.gov.in',
    mobile: '9876543210',
    password: 'admin123',
    role: 'ADMIN',
    preferredLanguage: 'en-IN'
  },
  {
    name: 'Rajesh Kumar',
    email: 'rajesh.kumar@email.com',
    mobile: '9876543211',
    password: 'user123',
    role: 'USER',
    preferredLanguage: 'hi'
  },
  {
    name: 'Priya Sharma',
    email: 'priya.sharma@email.com',
    mobile: '9876543212',
    password: 'user123',
    role: 'USER',
    preferredLanguage: 'ta'
  },
  {
    name: 'Amit Patel',
    email: 'amit.patel@email.com',
    mobile: '9876543213',
    password: 'user123',
    role: 'USER',
    preferredLanguage: 'gu'
  }
];

const seedCases = [
  {
    complainant: {
      name: 'Rajesh Kumar',
      email: 'rajesh.kumar@email.com',
      mobile: '9876543211',
      address: '123 Main Street, Delhi, India'
    },
    respondent: {
      name: 'ABC Electronics Pvt Ltd',
      email: 'support@abcelectronics.com',
      mobile: '9876543299',
      address: '456 Business Park, Gurgaon, India'
    },
    disputeType: 'CONSUMER_DISPUTE',
    description: 'I purchased a washing machine from ABC Electronics on 15th January 2024 for ₹25,000. The machine stopped working within 2 weeks of purchase. I have contacted their customer service multiple times but they have not provided any resolution. The warranty is still valid but they are refusing to repair or replace the defective product. I have all the purchase documents and warranty card.',
    status: 'RESOLVED',
    priority: 'LOW',
    resolutionAuthority: 'USER_ACCEPTED_AI',
    reviewDeadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    aiAnalysis: {
      summary: 'Consumer dispute regarding defective washing machine within warranty period. Customer has valid purchase documents and warranty card. Company has failed to provide after-sales service.',
      decision: 'Based on the Consumer Protection Act 2019, the company is liable to repair or replace the defective product within the warranty period. The consumer is entitled to compensation for the inconvenience caused.',
      resolution: 'COMPENSATION',
      confidence: 92
    },
    finalDecision: {
      decision: 'Company to replace the washing machine and pay ₹5,000 compensation for inconvenience',
      reasoning: 'The consumer has valid warranty and the company failed to provide after-sales service as per consumer protection laws.',
      decidedBy: 'AI Level 0 Judge',
      decidedAt: new Date('2024-03-20')
    }
  },
  {
    complainant: {
      name: 'Priya Sharma',
      email: 'priya.sharma@email.com',
      mobile: '9876543212',
      address: '789 Residential Area, Mumbai, India'
    },
    respondent: {
      name: 'XYZ Builders',
      email: 'info@xyzbuilders.com',
      mobile: '9876543288',
      address: '321 Construction Site, Pune, India'
    },
    disputeType: 'PROPERTY_DISPUTE',
    description: 'I booked a flat with XYZ Builders in December 2023 with a booking amount of ₹5,00,000. The builder promised possession by December 2024 but now they are delaying the project indefinitely. They are not providing any clear timeline for completion and are not responding to my queries. I want either possession of the flat as promised or refund of my booking amount with interest.',
    status: 'UNDER_REVIEW',
    priority: 'HIGH',
    reviewDeadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    aiAnalysis: {
      summary: 'Property dispute involving delayed possession of booked flat. Builder has not provided clear timeline for project completion.',
      decision: 'As per RERA regulations, builders are liable to pay penalty for delayed possession. The buyer has the right to either get possession with compensation or seek refund with interest.',
      resolution: 'MEDIATION',
      confidence: 85
    }
  },
  {
    complainant: {
      name: 'Amit Patel',
      email: 'amit.patel@email.com',
      mobile: '9876543213',
      address: '456 Office Complex, Bangalore, India'
    },
    respondent: {
      name: 'Tech Solutions Ltd',
      email: 'hr@techsolutions.com',
      mobile: '9876543277',
      address: '789 Tech Park, Bangalore, India'
    },
    disputeType: 'EMPLOYMENT_DISPUTE',
    description: 'I was working with Tech Solutions Ltd for 3 years as a Senior Developer. On 1st February 2024, I was terminated from my job without any proper notice period or reason. The company has not paid my salary for the last month and has refused to give me my experience letter and relieving letter. I have all the communication records and employment contract.',
    status: 'RESPONSE_PENDING',
    priority: 'MEDIUM',
    reviewDeadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    aiAnalysis: {
      summary: 'Employment dispute involving wrongful termination and non-payment of dues. Company has not provided proper notice or documentation.',
      decision: 'As per labor laws, termination without proper notice and non-payment of salary is illegal. The employee is entitled to salary dues, notice period pay, and necessary documentation.',
      resolution: 'COMPENSATION',
      confidence: 88
    }
  }
];

const seedDatabase = async () => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await Case.deleteMany({});

    console.log('Cleared existing data');

    // Insert users
    const createdUsers = [];
    for (const userData of seedUsers) {
      const user = new User(userData);
      await user.save();
      createdUsers.push(user);
      console.log(`Created user: ${user.name} (${user.email})`);
    }

    // Insert cases with proper user references
    for (let i = 0; i < seedCases.length; i++) {
      const caseData = { ...seedCases[i] };
      delete caseData.caseId; // Remove caseId to let it be auto-generated
      caseData.createdBy = createdUsers[i + 1]; // Skip admin user, start from first regular user
      
      const caseDoc = new Case(caseData);
      await caseDoc.save();
      
      // Add timeline entries
      await caseDoc.addTimelineEntry('CASE_CREATED', 'Case filed successfully', caseDoc.complainant.name);
      
      if (caseDoc.aiAnalysis) {
        await caseDoc.addTimelineEntry('AI_ANALYSIS_COMPLETED', 'AI Level 0 Judge analysis completed', 'AI System');
      }
      
      if (caseDoc.finalDecision) {
        await caseDoc.addTimelineEntry('CASE_RESOLVED', 'Case resolved with final decision', caseDoc.finalDecision.decidedBy);
      }
      
      console.log(`Created case: ${caseDoc.caseId}`);
    }

    console.log('\n=== Database Seeded Successfully ===');
    console.log('\nDemo Credentials:');
    console.log('==================');
    console.log('Admin Login:');
    console.log('  Email: admin@nyayaai.gov.in');
    console.log('  Password: admin123');
    console.log('\nUser Login:');
    console.log('  Email: rajesh.kumar@email.com');
    console.log('  Password: user123');
    console.log('\n  Email: priya.sharma@email.com');
    console.log('  Password: user123');
    console.log('\n  Email: amit.patel@email.com');
    console.log('  Password: user123');
    console.log('\nSample Cases Created:');
    console.log('====================');
    console.log('1. Consumer Dispute (Resolved) - Rajesh Kumar vs ABC Electronics');
    console.log('2. Property Dispute (Under Review) - Priya Sharma vs XYZ Builders');
    console.log('3. Employment Dispute (Response Pending) - Amit Patel vs Tech Solutions Ltd');

  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    mongoose.connection.close();
  }
};

// Connect to database and seed
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('Connected to MongoDB');
  seedDatabase();
})
.catch((error) => {
  console.error('MongoDB connection error:', error);
  process.exit(1);
});
