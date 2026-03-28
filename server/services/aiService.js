const OpenAI = require('openai');

const RESOLUTION_ENUM = ['MEDIATION', 'COMPENSATION', 'REJECT', 'FURTHER_REVIEW'];

function isOpenAIConfigured() {
  const k = process.env.OPENAI_API_KEY;
  return Boolean(k && k.trim() && k !== 'your_openai_api_key_here');
}

const openai = isOpenAIConfigured()
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

function normalizeResolution(value) {
  const raw = String(value || '')
    .trim()
    .toUpperCase()
    .replace(/-/g, '_');
  if (RESOLUTION_ENUM.includes(raw)) return raw;
  return 'FURTHER_REVIEW';
}

function clampConfidence(n) {
  const x = Number(n);
  if (Number.isNaN(x)) return 70;
  return Math.min(100, Math.max(0, Math.round(x)));
}

function parseJsonFromAssistantContent(text) {
  if (!text || typeof text !== 'string') throw new Error('Empty AI response');
  const trimmed = text.trim();
  const fence = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fence ? fence[1].trim() : trimmed;
  const objMatch = candidate.match(/\{[\s\S]*\}/);
  return JSON.parse(objMatch ? objMatch[0] : candidate);
}

/**
 * Deterministic fallback when OpenAI is unavailable or errors.
 */
function generateMockAIResponse(caseData) {
  const disputeTypes = {
    CONSUMER_DISPUTE: {
      resolution: 'COMPENSATION',
      confidence: 85,
      summary: 'Consumer dispute regarding product/service quality issues.',
      decision:
        'Based on the evidence provided, the consumer may be entitled to a refund of the paid amount plus additional compensation for the inconvenience caused.'
    },
    PROPERTY_DISPUTE: {
      resolution: 'MEDIATION',
      confidence: 75,
      summary: 'Property dispute between parties regarding ownership/usage rights.',
      decision:
        'This case requires mediation between both parties to reach a mutually agreeable solution regarding the property in question.'
    },
    EMPLOYMENT_DISPUTE: {
      resolution: 'COMPENSATION',
      confidence: 80,
      summary: 'Employment dispute involving termination or compensation issues.',
      decision:
        'The employee may be entitled to compensation as per applicable labour principles; settlement may include salary dues and notice.'
    },
    CONTRACT_DISPUTE: {
      resolution: 'MEDIATION',
      confidence: 70,
      summary: 'Contract dispute regarding terms and obligations.',
      decision:
        'Both parties should engage in mediation to clarify contract terms and reach a compromise that respects the original agreement.'
    },
    FAMILY_DISPUTE: {
      resolution: 'MEDIATION',
      confidence: 65,
      summary: 'Family dispute requiring sensitive handling.',
      decision:
        'Family disputes are best resolved through mediation with professional counsellors to ensure fair outcomes for all parties.'
    },
    FINANCIAL_DISPUTE: {
      resolution: 'COMPENSATION',
      confidence: 90,
      summary: 'Financial dispute involving monetary transactions.',
      decision:
        'Based on the material presented, the complainant may be entitled to recovery of the principal amount with applicable interest.'
    },
    OTHER: {
      resolution: 'FURTHER_REVIEW',
      confidence: 60,
      summary: 'General dispute requiring detailed examination.',
      decision:
        'This case requires further review by legal experts to determine the appropriate course of action.'
    }
  };

  const mockResponse = disputeTypes[caseData.disputeType] || disputeTypes.OTHER;

  return {
    summary: mockResponse.summary,
    decision: mockResponse.decision,
    resolution: mockResponse.resolution,
    confidence: mockResponse.confidence,
    analyzedAt: new Date()
  };
}

/**
 * Run AI analysis for a Mongoose Case document (saved, with caseId).
 * Returns object matching Case.aiAnalysis schema.
 */
async function analyzeCase(caseDoc) {
  const plain = caseDoc.toObject ? caseDoc.toObject() : caseDoc;

  if (openai && isOpenAIConfigured()) {
    try {
      const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';

      const prompt = `You are an AI legal assistant acting as a Level 0 Judge for NyayaAI (informational only, not a substitute for legal advice).

Analyze the following case and respond with ONLY valid JSON (no markdown), shape:
{"summary":"string","decision":"string","resolution":"MEDIATION|COMPENSATION|REJECT|FURTHER_REVIEW","confidence":number}

Case:
- Case ID: ${plain.caseId || 'N/A'}
- Dispute type: ${plain.disputeType}
- Complainant: ${plain.complainant?.name} (${plain.complainant?.email})
- Respondent: ${plain.respondent?.name} (${plain.respondent?.email})
- Description: ${plain.description}

Rules:
- summary: 2–5 sentences, neutral, factual.
- decision: preliminary recommendation for dispute resolution (plain language).
- resolution: exactly one of MEDIATION, COMPENSATION, REJECT, FURTHER_REVIEW.
- confidence: integer 0–100 for how confident the assessment is given the text.`;

      const completion = await openai.chat.completions.create({
        model,
        messages: [
          {
            role: 'system',
            content: 'You respond with JSON only. No markdown fences.'
          },
          { role: 'user', content: prompt }
        ],
        max_tokens: 1200,
        temperature: 0.25
      });

      const content = completion.choices[0]?.message?.content;
      const parsed = parseJsonFromAssistantContent(content);

      return {
        summary: String(parsed.summary || '').trim() || generateMockAIResponse(plain).summary,
        decision: String(parsed.decision || '').trim() || generateMockAIResponse(plain).decision,
        resolution: normalizeResolution(parsed.resolution),
        confidence: clampConfidence(parsed.confidence),
        analyzedAt: new Date()
      };
    } catch (err) {
      console.error('OpenAI analyzeCase error:', err.message);
      return generateMockAIResponse(plain);
    }
  }

  return generateMockAIResponse(plain);
}

module.exports = {
  analyzeCase,
  generateMockAIResponse,
  isOpenAIConfigured
};
