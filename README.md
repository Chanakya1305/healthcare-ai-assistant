# 🏥 Healthcare AI Assistant

AI-powered clinical decision support system using Claude AI for differential diagnosis generation, patient trend analysis, and medical data insights. Built with Python, FastAPI, PostgreSQL, and Anthropic's Claude API.

## 🎯 **Project Overview**

Enterprise-grade healthcare technology platform demonstrating:
- **Claude AI Integration** for intelligent medical analysis
- **HIPAA-compliant data architecture** with secure patient information storage
- **Type-safe API** using FastAPI and Pydantic validation
- **Structured medical data models** for clinical workflows
- **Time-series patient trend analysis** with historical pattern detection
- **Production-ready error handling** and logging

**Target Use Case:** Healthcare platforms like Regard and Aledade that need AI-assisted clinical decision support for physicians, enabling faster diagnosis, better patient outcomes, and reduced physician burnout.

---

## 🏗️ **Architecture**

```
┌──────────────────┐
│   Healthcare     │
│   Frontend UI    │  ← Physician dashboard, patient records
└────────┬─────────┘
         │
         │ REST API (POST /api/diagnosis)
         │
┌────────▼─────────┐
│  FastAPI Backend │  ← Python, Pydantic validation
│  (API Layer)     │     Request handling, business logic
└────────┬─────────┘
         │
         ├──────► Claude AI API  (Differential diagnosis)
         │         Anthropic SDK
         │
         └──────► PostgreSQL     (Patient data, audit trail)
                   HIPAA-compliant schema
```

---

## 🚀 **Key Features**

### **AI-Powered Diagnosis**
- ✅ Differential diagnosis generation using Claude Sonnet 4
- ✅ Structured medical reasoning with probability estimates
- ✅ Recommended diagnostic test suggestions
- ✅ Urgency level assessment (routine/urgent/emergency)
- ✅ Context-aware analysis using patient history

### **Patient Data Management**
- ✅ Secure patient record storage (HIPAA-compliant patterns)
- ✅ Medical history tracking
- ✅ Current medications database
- ✅ Vital signs monitoring
- ✅ Encounter history with AI analysis logs

### **Trend Analysis**
- ✅ Time-series patient data analysis
- ✅ AI-powered pattern detection
- ✅ Alert generation for concerning trends
- ✅ Historical comparison analytics

---

## 💻 **Tech Stack**

| Component | Technology |
|-----------|-----------|
| **Backend** | Python 3.11+, FastAPI, Pydantic |
| **AI/ML** | Anthropic Claude API (claude-sonnet-4) |
| **Database** | PostgreSQL 15, asyncpg |
| **Validation** | Zod-style schemas with Pydantic |
| **API Docs** | OpenAPI 3.0, Swagger UI |
| **Logging** | Structured JSON logging |

---

## 📦 **Installation**

### **Prerequisites**
- Python 3.11+
- PostgreSQL 15+
- Anthropic API key

### **Setup**

```bash
# Clone repository
git clone https://github.com/Chanakya1305/healthcare-ai-assistant.git
cd healthcare-ai-assistant

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set environment variables
cp .env.example .env
# Edit .env with your credentials:
# ANTHROPIC_API_KEY=your_key_here
# DB_HOST=localhost
# DB_PASSWORD=your_password

# Run database migrations
psql -U postgres -f migrations/001_schema.sql

# Start server
python src/index.py
```

**Server runs on:** http://localhost:5000
**API Documentation:** http://localhost:5000/docs

---

## 🔌 **API Endpoints**

### **POST /api/diagnosis**

Generate AI-powered differential diagnosis.

**Request:**
```json
{
  "patientData": {
    "patientId": "11111111-1111-1111-1111-111111111111",
    "symptoms": ["Persistent cough", "Fever 101°F", "Fatigue"],
    "vitalSigns": {
      "temperature": 101.0,
      "bloodPressure": "140/90",
      "heartRate": 95,
      "respiratoryRate": 22
    },
    "medicalHistory": ["Type 2 Diabetes", "Hypertension"],
    "currentMedications": ["Metformin 500mg", "Lisinopril 10mg"]
  },
  "clinicalNotes": "Patient presents with symptoms for 3 days",
  "priorityLevel": "urgent"
}
```

**Response:**
```json
{
  "encounterId": "uuid-here",
  "diagnosis": {
    "diagnoses": [
      {
        "condition": "Community-Acquired Pneumonia",
        "probability": "High",
        "reasoning": "Fever, cough, elevated respiratory rate, and patient comorbidities suggest bacterial pneumonia"
      },
      {
        "condition": "Influenza",
        "probability": "Medium",
        "reasoning": "Fever and systemic symptoms consistent with viral infection"
      }
    ],
    "recommendedTests": [
      "Chest X-ray",
      "Complete Blood Count (CBC)",
      "Sputum culture",
      "Influenza rapid test"
    ],
    "urgencyLevel": "Urgent"
  },
  "disclaimer": "This is AI-assisted clinical decision support. Final diagnosis must be made by a licensed physician."
}
```

### **GET /api/patients/{patientId}/trends**

Analyze patient trends over time.

**Query Parameters:**
- `timeframe`: "30 days" (default), "60 days", "90 days"

**Response:**
```json
{
  "trends": "Blood pressure shows increasing trend over past 30 days",
  "insights": "Patient may benefit from medication adjustment",
  "alerts": ["Systolic BP consistently above 140 mmHg"]
}
```

---

## 🗄️ **Database Schema**

### **Key Tables**

**patients**
- `id` (UUID, PK)
- `medical_record_number` (Unique identifier)
- `date_of_birth`, `gender`
- `encrypted_data` (JSONB for PHI)

**patient_encounters**
- `id` (UUID, PK)
- `patient_id` (FK → patients)
- `symptoms` (TEXT[])
- `vital_signs` (JSONB)
- `diagnosis_suggestions` (JSONB) - AI-generated
- `priority_level` (routine/urgent/emergency)

**medical_history**
- `id` (UUID, PK)
- `patient_id` (FK → patients)
- `condition_name`, `diagnosed_date`
- `status` (active/resolved/chronic)

**medications**
- `id` (UUID, PK)
- `patient_id` (FK → patients)
- `medication_name`, `dosage`, `frequency`
- `start_date`, `end_date`, `active`

---

## 🧪 **Testing**

```bash
# Run unit tests
pytest tests/

# Run with coverage
pytest --cov=src tests/

# Run specific test file
pytest tests/test_ai_service.py -v
```

---

## 🔐 **Security Considerations**

- ✅ **HIPAA Compliance Patterns:** Encrypted PHI storage
- ✅ **Input Validation:** Pydantic schemas prevent injection attacks
- ✅ **Parameterized Queries:** SQL injection prevention
- ✅ **Audit Logging:** All AI analysis calls logged for compliance
- ✅ **Error Masking:** Generic error messages to clients
- ✅ **Rate Limiting:** Prevent API abuse (not included in demo)

**Production Requirements:**
- Implement OAuth 2.0 authentication
- Add role-based access control (RBAC)
- Enable database encryption at rest
- Set up comprehensive audit trails
- Implement HTTPS/TLS
- Add PHI access logging for compliance

---

## 📈 **Claude AI Integration Details**

### **Prompt Engineering**

The system uses structured prompts with:
- Patient context (symptoms, vitals, history)
- Clear output format requirements (JSON)
- Medical domain constraints
- Safety disclaimers

### **Model Configuration**

```python
model='claude-sonnet-4-20250514'
temperature=0.3  # Lower for consistent medical analysis
max_tokens=4000
```

### **Response Parsing**

Robust JSON extraction handling:
- Markdown code block detection
- Fallback parsing for non-JSON responses
- Error recovery with partial data

---

## 🚀 **Future Enhancements**

- [ ] **Multi-specialty Support:** Cardiology, oncology, pediatrics
- [ ] **Image Analysis:** X-ray, MRI interpretation via Claude Vision
- [ ] **Drug Interaction Checking:** Automated medication safety
- [ ] **Clinical Guidelines Integration:** Evidence-based recommendations
- [ ] **Real-time Alerts:** WebSocket notifications for urgent cases
- [ ] **Multi-language Support:** Spanish, Mandarin for diverse populations

---

## 🤝 **Contributing**

This is a portfolio project demonstrating AI healthcare applications.

**Contact:**
- GitHub: https://github.com/Chanakya1305
- LinkedIn: [Your LinkedIn]
- Email: chanakyak67@gmail.com

---

## 📄 **License**

MIT License - For educational and portfolio purposes.

---

## 🎓 **Learning Outcomes**

This project demonstrates:
- ✅ **Claude AI integration** with production patterns
- ✅ **Healthcare data modeling** with HIPAA considerations
- ✅ **FastAPI async patterns** for high-performance APIs
- ✅ **Type-safe Python** with Pydantic validation
- ✅ **Prompt engineering** for medical domain
- ✅ **Error handling** and logging best practices
- ✅ **PostgreSQL** with healthcare-specific schemas

---

**Built by Chanakya K** | Senior Software Engineer
Python, FastAPI, Claude AI, Healthcare Technology
