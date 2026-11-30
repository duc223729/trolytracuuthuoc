import type { ClinicalPreset } from '../types/interaction';

export const CLINICAL_PRESETS: ClinicalPreset[] = [
  {
    id: 'cardio-warfarin',
    title: 'Tim mạch & Kháng đông (CYP2C9 / Chảy máu)',
    specialty: 'Tim mạch',
    medications: 'Warfarin 5mg\nAspirin 81mg\nAmiodarone 200mg\nOmeprazole 20mg\nAtorvastatin 20mg',
    patientContext: {
      elderly: true,
      renalImpairment: false,
      hepaticImpairment: false,
      notes: 'Bệnh nhân rung nhĩ kèm bệnh mạch vành mạn'
    },
    learningPoint: 'Theo dõi tương tác hiệp đồng xuất huyết và ức chế chuyển hóa CYP2C9 của Warfarin.'
  },
  {
    id: 'triple-whammy',
    title: 'Bộ ba nguy cơ thận cấp (Triple Whammy)',
    specialty: 'Thận - Nội tiết',
    medications: 'Enalapril 10mg\nFurosemide 40mg\nIbuprofen 400mg\nMetformin 850mg',
    patientContext: {
      elderly: true,
      renalImpairment: true,
      hepaticImpairment: false,
      notes: 'Bệnh nhân tăng huyết áp, đái tháo đường type 2, đau khớp gối'
    },
    learningPoint: 'Phối hợp ACEi + Lợi tiểu + NSAID gây co tiểu động mạch đến và giãn tiểu động mạch đi, dễ dẫn tới suy thận cấp.'
  },
  {
    id: 'macrolide-statin',
    title: 'Kháng sinh Macrolide & Rối loạn lipid máu',
    specialty: 'Nhiễm khuẩn',
    medications: 'Clarithromycin 500mg\nSimvastatin 40mg\nAmlodipine 5mg\nDomperidone 10mg',
    patientContext: {
      elderly: false,
      renalImpairment: false,
      hepaticImpairment: false,
      notes: 'Điều trị viêm phổi cộng đồng trên nền tăng huyết áp, rối loạn lipid'
    },
    learningPoint: 'Ức chế mạnh CYP3A4 làm tăng nồng độ Simvastatin (nguy cơ tiêu cơ vân) và kéo dài khoảng QT với Domperidone.'
  },
  {
    id: 'serotonin-syndrome',
    title: 'Giảm đau & Tâm thần kinh (Hội chứng Serotonin)',
    specialty: 'Thần kinh',
    medications: 'Sertraline 50mg\nTramadol 50mg\nDiazepam 5mg\nCiprofloxacin 500mg',
    patientContext: {
      elderly: false,
      renalImpairment: false,
      hepaticImpairment: false,
      notes: 'Bệnh nhân trầm cảm đang dùng giảm đau bậc 2 và kháng sinh'
    },
    learningPoint: 'Nguy cơ hội chứng Serotonin, ức chế thần kinh trung ương và hạ ngưỡng co giật.'
  }
];
