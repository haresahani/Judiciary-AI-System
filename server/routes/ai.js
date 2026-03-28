const express = require('express');
const OpenAI = require('openai');
const Case = require('../models/Case');
const { auth } = require('../middleware/auth');
const router = express.Router();

// Initialize OpenAI client
const openai = process.env.OPENAI_API_KEY ? new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
}) : null;

// Mock AI response function
const generateMockAIResponse = (caseData) => {
  const disputeTypes = {
    'CONSUMER_DISPUTE': {
      resolution: 'COMPENSATION',
      confidence: 85,
      summary: 'Consumer dispute regarding product/service quality issues.',
      decision: 'Based on the evidence provided, the consumer is entitled to a refund of the paid amount plus additional compensation for the inconvenience caused.'
    },
    'PROPERTY_DISPUTE': {
      resolution: 'MEDIATION',
      confidence: 75,
      summary: 'Property dispute between parties regarding ownership/usage rights.',
      decision: 'This case requires mediation between both parties to reach a mutually agreeable solution regarding the property in question.'
    },
    'EMPLOYMENT_DISPUTE': {
      resolution: 'COMPENSATION',
      confidence: 80,
      summary: 'Employment dispute involving termination or compensation issues.',
      decision: 'The employee is entitled to compensation as per labor laws. Recommended settlement includes salary dues and severance pay.'
    },
    'CONTRACT_DISPUTE': {
      resolution: 'MEDIATION',
      confidence: 70,
      summary: 'Contract dispute regarding terms and obligations.',
      decision: 'Both parties should engage in mediation to clarify contract terms and reach a compromise that respects the original agreement.'
    },
    'FAMILY_DISPUTE': {
      resolution: 'MEDIATION',
      confidence: 65,
      summary: 'Family dispute requiring sensitive handling.',
      decision: 'Family disputes are best resolved through mediation with professional counselors to ensure fair outcomes for all parties.'
    },
    'FINANCIAL_DISPUTE': {
      resolution: 'COMPENSATION',
      confidence: 90,
      summary: 'Financial dispute involving monetary transactions.',
      decision: 'Based on financial records, the complainant is entitled to recovery of the principal amount with applicable interest.'
    },
    'OTHER': {
      resolution: 'FURTHER_REVIEW',
      confidence: 60,
      summary: 'General dispute requiring detailed examination.',
      decision: 'This case requires further review by legal experts to determine the appropriate course of action.'
    }
  };

  const mockResponse = disputeTypes[caseData.disputeType] || disputeTypes['OTHER'];
  
  return {
    ...mockResponse,
    analyzedAt: new Date()
  };
};

// @route   POST /api/ai/analyze-case
// @desc    Analyze case using AI
router.post('/analyze-case', auth, async (req, res) => {
  try {
    const { caseId } = req.body;

    if (!caseId) {
      return res.status(400).json({
        success: false,
        message: 'Case ID is required'
      });
    }

    // Find the case
    const caseDoc = await Case.findById(caseId).populate('createdBy', 'name');
    if (!caseDoc) {
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }

    // Check if user owns the case
    if (caseDoc.createdBy._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    let aiAnalysis;

    if (openai && process.env.OPENAI_API_KEY !== 'your_openai_api_key_here') {
      // Use OpenAI API
      try {
        const prompt = `You are an AI legal assistant acting as a Level 0 Judge for NyayaAI.

Analyze the following case details and provide a structured legal analysis:

Case Details:
- Case ID: ${caseDoc.caseId}
- Dispute Type: ${caseDoc.disputeType}
- Complainant: ${caseDoc.complainant.name}
- Respondent: ${caseDoc.respondent.name}
- Description: ${caseDoc.description}

Please provide:
1. A structured legal summary of the case
2. A fair preliminary recommendation
3. Suggest resolution type (mediation/compensation/reject/further review)
4. Give confidence score (0-100)

Be neutral, realistic, and base your analysis on general legal principles. Format your response as JSON with the following structure:
{
  "summary": "Legal summary",
  "decision": "Detailed decision",
  "resolution": "MEDIATION|COMPENSATION|REJECT|FURTHER_REVIEW",
  "confidence": 85
}`;

        const completion = await openai.chat.completions.create({
          model: "gpt-3.5-turbo",
          messages: [
            {
              role: "system",
              content: "You are an AI legal assistant. Always respond with valid JSON only."
            },
            {
              role: "user",
              content: prompt
            }
          ],
          max_tokens: 1000,
          temperature: 0.3
        });

        const aiResponse = JSON.parse(completion.choices[0].message.content);
        aiAnalysis = {
          ...aiResponse,
          analyzedAt: new Date()
        };
      } catch (openaiError) {
        console.error('OpenAI API error:', openaiError);
        // Fallback to mock response
        aiAnalysis = generateMockAIResponse(caseDoc);
      }
    } else {
      // Use mock AI response
      aiAnalysis = generateMockAIResponse(caseDoc);
    }

    // Update case with AI analysis
    caseDoc.aiAnalysis = aiAnalysis;
    caseDoc.status = 'RESPONSE_PENDING';
    await caseDoc.save();

    // Add timeline entry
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
// @desc    Check AI service status
router.get('/status', async (req, res) => {
  try {
    const isAIActive = openai && process.env.OPENAI_API_KEY !== 'your_openai_api_key_here';
    
    res.json({
      success: true,
      data: {
        aiService: isAIActive ? 'OpenAI API' : 'Mock AI',
        status: 'operational',
        message: isAIActive ? 'AI service is active with OpenAI API' : 'AI service is active with mock responses'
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
