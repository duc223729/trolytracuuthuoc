export type InteractionSeverity = 'Nghiêm trọng' | 'Trung bình' | 'Nhẹ';

export type MechanismCategory = 'Dược động học' | 'Dược lực học' | 'Hỗn hợp' | 'Trùng lặp nhóm thuốc';

export interface PatientContext {
  elderly: boolean;
  renalImpairment: boolean;
  hepaticImpairment: boolean;
  notes: string;
}

export interface IdentifiedMedication {
  inputName: string;
  genericName: string;
  drugClass: string;
}

export interface DrugInteraction {
  id: string;
  drugs: string[];
  severity: InteractionSeverity;
  mechanismType: MechanismCategory;
  mechanismSummary: string;
  clinicalEffect: string;
  management: string;
  monitoring: string;
}

export interface AnalysisResult {
  summary: string;
  identifiedMedications: IdentifiedMedication[];
  interactions: DrugInteraction[];
  regimenNotes: string[];
  disclaimer: string;
  analyzedAt: string;
}

export interface HistoryEntry {
  id: string;
  medicationsInput: string;
  patientContext: PatientContext;
  result: AnalysisResult;
  createdAt: string;
}

export interface ClinicalPreset {
  id: string;
  title: string;
  specialty: string;
  medications: string;
  patientContext: PatientContext;
  learningPoint: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  model?: string;
}
