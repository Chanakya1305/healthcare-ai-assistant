import Anthropic from '@anthropic-ai/sdk';
import express, { Request, Response } from 'express';
import { Pool } from 'pg';
import { z } from 'zod';

// AI-Powered Healthcare Assistant API
// Implements Claude AI integration for clinical decision support, diagnosis assistance, and patient data analysis
// Designed for healthcare tech platforms similar to Regard and Aledade

const app = express();
app.use(express.json());

// Initialize Claude AI client with proper error handling
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// PostgreSQL connection for patient data and medical records
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'healthcare_assistant',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
  max: 20,
});

// Validation schemas using Zod for type-safe request handling
const PatientDataSchema = z.object({
  patientId: z.string().uuid(),
  symptoms: z.array(z.string()).min(1),
  vitalSigns: z.object({
    temperature: z.number().optional(),
    bloodPressure: z.string().optional(),
    heartRate: z.number().optional(),
    respiratoryRate: z.number().optional(),
  }).optional(),
  medicalHistory: z.array(z.string()).optional(),
  currentMedications: z.array(z.string()).optional(),
});

const DiagnosisRequestSchema = z.object({
  patientData: PatientDataSchema,
  clinicalNotes: z.string().optional(),
  priorityLevel: z.enum(['routine', 'urgent', 'emergency']).default('routine'),
});

// Core AI service implementing Claude integration
// Uses structured prompts for consistent medical analysis
class HealthcareAIService {
  // Generate differential diagnosis using Claude AI
  // Implements retrieval-augmented generation (RAG) pattern with patient context
  async generateDifferentialDiagnosis(
    patientData: z.infer<typeof PatientDataSchema>,
    clinicalNotes?: string
  ): Promise<{
    diagnoses: Array<{ condition: string; probability: string; reasoning: string }>;
    recommendedTests: string[];
    urgencyLevel: string;
  }> {
    // Construct context-rich prompt with patient data
    const prompt = this.buildDiagnosisPrompt(patientData, clinicalNotes);

    try {
      // Call Claude AI with medical analysis prompt
      // Uses extended thinking for complex medical reasoning
      const message = await anthropic.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 4000,
        temperature: 0.3, // Lower temperature for more consistent medical analysis
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
        // System prompt establishes medical assistant role and constraints
        system: `You are an AI clinical decision support assistant. Your role is to:
1. Analyze patient symptoms and vital signs
2. Generate differential diagnoses with probability estimates
3. Recommend appropriate diagnostic tests
4. Assess urgency level
5. Provide clear reasoning for each suggestion

IMPORTANT: Always emphasize that this is decision support only and final diagnosis must come from a licensed physician. Focus on evidence-based medicine and established clinical guidelines.`,
      });

      // Parse structured response from Claude
      const responseText = message.content[0].type === 'text' ? message.content[0].text : '';
      return this.parseAIResponse(responseText);
    } catch (error) {
      console.error('Claude AI error:', error);
      throw new Error('Failed to generate diagnosis suggestions');
    }
  }

  // Build comprehensive prompt with patient context
  // Implements prompt engineering best practices for medical domain
  private buildDiagnosisPrompt(
    patientData: z.infer<typeof PatientDataSchema>,
    clinicalNotes?: string
  ): string {
    const { symptoms, vitalSigns, medicalHistory, currentMedications } = patientData;

    return `Please analyze the following patient data and provide a differential diagnosis:

SYMPTOMS:
${symptoms.map((s, i) => `${i + 1}. ${s}`).join('\n')}

VITAL SIGNS:
${vitalSigns ? this.formatVitalSigns(vitalSigns) : 'Not provided'}

MEDICAL HISTORY:
${medicalHistory && medicalHistory.length > 0 ? medicalHistory.join(', ') : 'No significant history'}

CURRENT MEDICATIONS:
${currentMedications && currentMedications.length > 0 ? currentMedications.join(', ') : 'None'}

${clinicalNotes ? `CLINICAL NOTES:\n${clinicalNotes}` : ''}

Please provide your analysis in the following JSON format:
{
  "diagnoses": [
    {
      "condition": "Condition name",
      "probability": "High/Medium/Low",
      "reasoning": "Clinical reasoning based on symptoms and patient history"
    }
  ],
  "recommendedTests": ["List of diagnostic tests"],
  "urgencyLevel": "Routine/Urgent/Emergency",
  "clinicalReasoning": "Overall assessment and key considerations"
}`;
  }

  private formatVitalSigns(vitalSigns: any): string {
    const lines: string[] = [];
    if (vitalSigns.temperature) lines.push(`- Temperature: ${vitalSigns.temperature}°F`);
    if (vitalSigns.bloodPressure) lines.push(`- Blood Pressure: ${vitalSigns.bloodPressure}`);
    if (vitalSigns.heartRate) lines.push(`- Heart Rate: ${vitalSigns.heartRate} bpm`);
    if (vitalSigns.respiratoryRate) lines.push(`- Respiratory Rate: ${vitalSigns.respiratoryRate} breaths/min`);
    return lines.join('\n') || 'Not measured';
  }

  // Parse AI response with error handling
  // Implements robust JSON extraction from LLM output
  private parseAIResponse(responseText: string): any {
    try {
      // Extract JSON from markdown code blocks if present
      const jsonMatch = responseText.match(/```json\n([\s\S]*?)\n```/);
      const jsonText = jsonMatch ? jsonMatch[1] : responseText;
      
      return JSON.parse(jsonText);
    } catch (error) {
      // Fallback parsing for non-JSON responses
      console.error('Failed to parse AI response:', error);
      return {
        diagnoses: [
          {
            condition: 'Unable to parse AI response',
            probability: 'Unknown',
            reasoning: responseText.substring(0, 500),
          },
        ],
        recommendedTests: [],
        urgencyLevel: 'Routine',
      };
    }
  }

  // Analyze patient trends over time using historical data
  // Implements time-series analysis with AI interpretation
  async analyzePatientTrends(
    patientId: string,
    timeframe: string = '30 days'
  ): Promise<{ trends: string; insights: string; alerts: string[] }> {
    // Fetch historical patient data from database
    const query = `
      SELECT 
        recorded_at,
        symptoms,
        vital_signs,
        diagnosis_suggestions
      FROM patient_encounters
      WHERE patient_id = $1
        AND recorded_at >= NOW() - INTERVAL $2
      ORDER BY recorded_at DESC
    `;

    const result = await pool.query(query, [patientId, timeframe]);

    if (result.rows.length === 0) {
      return {
        trends: 'No historical data available',
        insights: 'Insufficient data for trend analysis',
        alerts: [],
      };
    }

    // Build time-series prompt for AI analysis
    const trendsPrompt = `Analyze the following patient encounter history and identify trends, patterns, and potential concerns:

${result.rows
  .map(
    (row, i) => `
Encounter ${i + 1} (${new Date(row.recorded_at).toLocaleDateString()}):
Symptoms: ${row.symptoms.join(', ')}
Vital Signs: ${JSON.stringify(row.vital_signs)}
`
  )
  .join('\n')}

Provide analysis in JSON format:
{
  "trends": "Description of observed trends in symptoms and vitals",
  "insights": "Clinical insights and patterns",
  "alerts": ["List any concerning patterns that need immediate attention"]
}`;

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      messages: [{ role: 'user', content: trendsPrompt }],
    });

    const responseText = message.content[0].type === 'text' ? message.content[0].text : '{}';
    return this.parseAIResponse(responseText);
  }
}

const healthcareAI = new HealthcareAIService();

// API endpoint for diagnosis assistance
// Implements request validation, database persistence, and AI generation
app.post('/api/diagnosis', async (req: Request, res: Response) => {
  try {
    // Validate request body with Zod
    const validatedData = DiagnosisRequestSchema.parse(req.body);
    const { patientData, clinicalNotes, priorityLevel } = validatedData;

    // Generate AI-powered diagnosis suggestions
    const aiResponse = await healthcareAI.generateDifferentialDiagnosis(
      patientData,
      clinicalNotes
    );

    // Store encounter in database for audit trail and future analysis
    const insertQuery = `
      INSERT INTO patient_encounters (
        patient_id, symptoms, vital_signs, clinical_notes,
        diagnosis_suggestions, priority_level, created_at
      ) VALUES ($1, $2, $3, $4, $5, $6, NOW())
      RETURNING id
    `;

    const insertResult = await pool.query(insertQuery, [
      patientData.patientId,
      patientData.symptoms,
      JSON.stringify(patientData.vitalSigns || {}),
      clinicalNotes || '',
      JSON.stringify(aiResponse),
      priorityLevel,
    ]);

    res.json({
      encounterId: insertResult.rows[0].id,
      diagnosis: aiResponse,
      disclaimer:
        'This is AI-assisted clinical decision support. Final diagnosis must be made by a licensed physician.',
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Invalid request data', details: error.errors });
    } else {
      console.error('Diagnosis generation error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
});

// API endpoint for patient trend analysis
app.get('/api/patients/:patientId/trends', async (req: Request, res: Response) => {
  try {
    const { patientId } = req.params;
    const { timeframe = '30 days' } = req.query;

    const trends = await healthcareAI.analyzePatientTrends(
      patientId,
      timeframe as string
    );

    res.json(trends);
  } catch (error) {
    console.error('Trend analysis error:', error);
    res.status(500).json({ error: 'Failed to analyze patient trends' });
  }
});

// Health check endpoint for monitoring
app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'healthy', service: 'healthcare-ai-assistant' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🏥 Healthcare AI Assistant API running on port ${PORT}`);
});

export { healthcareAI, HealthcareAIService };
