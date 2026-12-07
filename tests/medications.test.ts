import { describe, expect, it } from 'vitest';
import { CLINICAL_PRESETS } from '../src/data/clinicalPresets';
import { parseMedicationList } from '../src/utils/medications';

describe('parseMedicationList', () => {
  it('tách danh sách thuốc theo xuống dòng, dấu phẩy và dấu chấm phẩy', () => {
    const input = 'Warfarin 5mg\nAspirin 81mg, Omeprazole 20mg; Atorvastatin 20mg';
    expect(parseMedicationList(input)).toEqual([
      'Warfarin 5mg',
      'Aspirin 81mg',
      'Omeprazole 20mg',
      'Atorvastatin 20mg'
    ]);
  });

  it('loại bỏ khoảng trắng thừa và các dòng trống', () => {
    const input = '  \n  Metformin 850mg \n , , \n Enalapril 10mg  \n ';
    expect(parseMedicationList(input)).toEqual([
      'Metformin 850mg',
      'Enalapril 10mg'
    ]);
  });

  it('trả về mảng rỗng khi chuỗi đầu vào trống', () => {
    expect(parseMedicationList('   \n\n , ; ')).toEqual([]);
  });
});

describe('CLINICAL_PRESETS', () => {
  it('mỗi ca lâm sàng mẫu có ít nhất 2 thuốc và thông tin học tập đầy đủ', () => {
    expect(CLINICAL_PRESETS.length).toBeGreaterThanOrEqual(4);
    for (const preset of CLINICAL_PRESETS) {
      const meds = parseMedicationList(preset.medications);
      expect(meds.length).toBeGreaterThanOrEqual(2);
      expect(preset.title.trim().length).toBeGreaterThan(0);
      expect(preset.learningPoint.trim().length).toBeGreaterThan(0);
    }
  });
});
