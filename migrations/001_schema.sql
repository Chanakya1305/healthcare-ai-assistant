-- Healthcare AI Assistant - Database Schema
-- Designed for HIPAA-compliant patient data storage and AI-powered clinical decision support

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Patients table - stores basic patient demographics
-- Implements HIPAA-compliant data storage with audit fields
CREATE TABLE patients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  medical_record_number VARCHAR(50) UNIQUE NOT NULL,
  date_of_birth DATE NOT NULL,
  gender VARCHAR(20),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  -- HIPAA compliance: encrypt PHI at application layer before storage
  encrypted_data JSONB -- Stores encrypted name, contact info
);

-- Patient encounters table - stores clinical visits and AI analysis
CREATE TABLE patient_encounters (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  encounter_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  symptoms TEXT[] NOT NULL, -- Array of presenting symptoms
  vital_signs JSONB, -- Flexible structure for vitals
  clinical_notes TEXT,
  diagnosis_suggestions JSONB, -- AI-generated differential diagnoses
  priority_level VARCHAR(20) CHECK (priority_level IN ('routine', 'urgent', 'emergency')),
  physician_id UUID, -- Reference to provider (not included in this demo)
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for fast patient lookup
CREATE INDEX idx_encounters_patient_date ON patient_encounters(patient_id, encounter_date DESC);

-- Index for priority filtering (urgent/emergency cases)
CREATE INDEX idx_encounters_priority ON patient_encounters(priority_level, encounter_date DESC) 
  WHERE priority_level IN ('urgent', 'emergency');

-- Medical history table - stores patient's historical conditions
CREATE TABLE medical_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  condition_name VARCHAR(255) NOT NULL,
  diagnosed_date DATE,
  status VARCHAR(50) CHECK (status IN ('active', 'resolved', 'chronic')),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_medical_history_patient ON medical_history(patient_id, diagnosed_date DESC);

-- Medications table - current and historical medications
CREATE TABLE medications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  medication_name VARCHAR(255) NOT NULL,
  dosage VARCHAR(100),
  frequency VARCHAR(100),
  start_date DATE NOT NULL,
  end_date DATE,
  prescribed_by UUID,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_medications_patient_active ON medications(patient_id) WHERE active = true;

-- AI analysis logs - tracks all AI model invocations for audit trail
CREATE TABLE ai_analysis_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  encounter_id UUID REFERENCES patient_encounters(id) ON DELETE SET NULL,
  model_version VARCHAR(100),
  prompt_tokens INTEGER,
  completion_tokens INTEGER,
  response_time_ms INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_ai_logs_encounter ON ai_analysis_logs(encounter_id);

-- View for patient summary - aggregates key patient data for AI context
CREATE VIEW patient_summary AS
SELECT 
  p.id as patient_id,
  p.medical_record_number,
  p.date_of_birth,
  p.gender,
  ARRAY_AGG(DISTINCT mh.condition_name) FILTER (WHERE mh.status = 'active') as active_conditions,
  ARRAY_AGG(DISTINCT m.medication_name) FILTER (WHERE m.active = true) as current_medications,
  COUNT(pe.id) as total_encounters,
  MAX(pe.encounter_date) as last_encounter_date
FROM patients p
LEFT JOIN medical_history mh ON p.id = mh.patient_id
LEFT JOIN medications m ON p.id = m.patient_id
LEFT JOIN patient_encounters pe ON p.id = pe.patient_id
GROUP BY p.id, p.medical_record_number, p.date_of_birth, p.gender;

-- Function to calculate patient age
CREATE OR REPLACE FUNCTION calculate_age(dob DATE)
RETURNS INTEGER AS $$
BEGIN
  RETURN EXTRACT(YEAR FROM AGE(dob));
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Sample data for development/testing
INSERT INTO patients (id, medical_record_number, date_of_birth, gender) VALUES
  ('11111111-1111-1111-1111-111111111111', 'MRN001', '1985-06-15', 'Female'),
  ('22222222-2222-2222-2222-222222222222', 'MRN002', '1978-03-22', 'Male');

INSERT INTO medical_history (patient_id, condition_name, diagnosed_date, status) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Type 2 Diabetes', '2020-01-15', 'chronic'),
  ('11111111-1111-1111-1111-111111111111', 'Hypertension', '2019-08-10', 'chronic');

INSERT INTO medications (patient_id, medication_name, dosage, frequency, start_date, active) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Metformin', '500mg', 'Twice daily', '2020-01-15', true),
  ('11111111-1111-1111-1111-111111111111', 'Lisinopril', '10mg', 'Once daily', '2019-08-10', true);
