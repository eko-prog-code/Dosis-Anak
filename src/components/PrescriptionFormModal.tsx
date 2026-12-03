import { useEffect, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import type { Medication, Prescription, PrescriptionRecord } from '../types/prescription';

interface MedicationDraft {
  key: string;
  name: string;
  form: string;
  strength: string;
  strength_unit: string;
  dose_per_package: string;
  dose_unit: string;
  display_dose: string;
}

interface PrescriptionFormModalProps {
  isOpen: boolean;
  editingRecord: PrescriptionRecord | null;
  suggestedId: string;
  availableCategories: string[];
  onClose: () => void;
  onSave: (
    id: string,
    payload: Prescription,
    existingStoragePath?: string,
  ) => Promise<void>;
}

const CUSTOM_CATEGORY_VALUE = '__CUSTOM__';

function createEmptyMedication(index: number): MedicationDraft {
  return {
    key: `MED${String(index).padStart(3, '0')}`,
    name: '',
    form: 'TAB',
    strength: '',
    strength_unit: 'mg',
    dose_per_package: '',
    dose_unit: 'mg',
    display_dose: '',
  };
}

function toDraftsFromRecord(meds: Record<string, Medication>): MedicationDraft[] {
  return Object.entries(meds)
    .sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true }))
    .map(([key, med]) => ({
      key,
      name: med.name || '',
      form: med.form || 'TAB',
      strength: med.strength !== undefined ? String(med.strength) : '',
      strength_unit: med.strength_unit || 'mg',
      dose_per_package: String(med.dose_per_package ?? ''),
      dose_unit: med.dose_unit || 'mg',
      display_dose: med.display_dose || '',
    }));
}

function roundSmart(value: number): number {
  return Math.round(value * 1000) / 1000;
}

export function PrescriptionFormModal({
  isOpen,
  editingRecord,
  suggestedId,
  availableCategories,
  onClose,
  onSave,
}: PrescriptionFormModalProps) {
  const [id, setId] = useState('');
  const [categorySelect, setCategorySelect] = useState('');
  const [customCategory, setCustomCategory] = useState('');
  const [formula, setFormula] = useState('Formula 1');
  const [weight, setWeight] = useState('');
  const [frequencyPerDay, setFrequencyPerDay] = useState('3');
  const [intervalHours, setIntervalHours] = useState('');
  const [dosePerIntake, setDosePerIntake] = useState('1');
  const [doseUnit, setDoseUnit] = useState('bungkus');
  const [durationDays, setDurationDays] = useState('5');
  const [totalPackages, setTotalPackages] = useState('15');
  const [administrationTiming, setAdministrationTiming] = useState('');
  const [administrationInstruction, setAdministrationInstruction] = useState('');
  const [medications, setMedications] = useState<MedicationDraft[]>([createEmptyMedication(1)]);

  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    setFormError(null);
    setIsSubmitting(false);

    if (editingRecord) {
      setId(editingRecord.id);
      if (availableCategories.includes(editingRecord.category)) {
        setCategorySelect(editingRecord.category);
        setCustomCategory('');
      } else {
        setCategorySelect(CUSTOM_CATEGORY_VALUE);
        setCustomCategory(editingRecord.category);
      }
      setFormula(editingRecord.formula || 'Formula 1');
      setWeight(String(editingRecord.patient?.weight ?? ''));
      setFrequencyPerDay(String(editingRecord.frequency_per_day ?? 3));
      setIntervalHours(
        editingRecord.interval_hours !== undefined ? String(editingRecord.interval_hours) : '',
      );
      setDosePerIntake(String(editingRecord.dose_per_intake ?? 1));
      setDoseUnit(editingRecord.dose_unit || 'bungkus');
      setDurationDays(String(editingRecord.duration_days ?? 5));
      setTotalPackages(String(editingRecord.total_packages ?? 15));
      setAdministrationTiming(editingRecord.administration_timing || '');
      setAdministrationInstruction(editingRecord.administration_instruction || '');

      const drafts = toDraftsFromRecord(editingRecord.medications || {});
      setMedications(drafts.length > 0 ? drafts : [createEmptyMedication(1)]);
    } else {
      setId(suggestedId);
      setCategorySelect(availableCategories[0] || 'Obat Batuk Pilek');
      setCustomCategory('');
      setFormula('Formula 1');
      setWeight('');
      setFrequencyPerDay('3');
      setIntervalHours('');
      setDosePerIntake('1');
      setDoseUnit('bungkus');
      setDurationDays('5');
      setTotalPackages('15');
      setAdministrationTiming('');
      setAdministrationInstruction('');
      setMedications([createEmptyMedication(1)]);
    }
  }, [isOpen, editingRecord, suggestedId, availableCategories]);

  if (!isOpen) return null;

  const handleAutoCalcPackages = (nextFreq: string, nextIntake: string, nextDays: string) => {
    const f = Number(nextFreq);
    const i = Number(nextIntake);
    const d = Number(nextDays);
    if (Number.isFinite(f) && Number.isFinite(i) && Number.isFinite(d) && f > 0 && i > 0 && d > 0) {
      setTotalPackages(String(roundSmart(f * i * d)));
    }
  };

  const handleMedicationChange = (
    idx: number,
    field: keyof MedicationDraft,
    value: string,
  ) => {
    setMedications((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item)),
    );
  };

  const handleAddMedication = () => {
    setMedications((prev) => [...prev, createEmptyMedication(prev.length + 1)]);
  };

  const handleRemoveMedication = (idx: number) => {
    if (medications.length <= 1) return;
    setMedications((prev) =>
      prev
        .filter((_, i) => i !== idx)
        .map((item, i) => ({
          ...item,
          key: `MED${String(i + 1).padStart(3, '0')}`,
        })),
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const resolvedCategory =
      categorySelect === CUSTOM_CATEGORY_VALUE ? customCategory.trim() : categorySelect.trim();

    if (!id.trim()) {
      setFormError('ID Resep wajib diisi.');
      return;
    }
    if (!resolvedCategory) {
      setFormError('Kategori wajib dipilih atau diisi.');
      return;
    }

    const parsedWeight = Number(weight);
    const parsedFreq = Number(frequencyPerDay);
    const parsedIntake = Number(dosePerIntake);
    const parsedDuration = Number(durationDays);
    const parsedPackages = Number(totalPackages);
    const parsedInterval = intervalHours.trim() ? Number(intervalHours) : undefined;

    if (!Number.isFinite(parsedWeight) || parsedWeight <= 0) {
      setFormError('Berat badan harus lebih dari 0 kg.');
      return;
    }
    if (!Number.isFinite(parsedFreq) || parsedFreq <= 0) {
      setFormError('Frekuensi per hari harus lebih dari 0.');
      return;
    }
    if (!Number.isFinite(parsedIntake) || parsedIntake <= 0) {
      setFormError('Dosis per minum harus lebih dari 0.');
      return;
    }
    if (!Number.isFinite(parsedDuration) || parsedDuration <= 0) {
      setFormError('Durasi hari harus lebih dari 0.');
      return;
    }
    if (!Number.isFinite(parsedPackages) || parsedPackages <= 0) {
      setFormError('Total bungkus harus lebih dari 0.');
      return;
    }

    const medicationsRecord: Record<string, Medication> = {};
    for (let i = 0; i < medications.length; i += 1) {
      const m = medications[i];
      const medKey = `MED${String(i + 1).padStart(3, '0')}`;
      if (!m.name.trim()) {
        setFormError(`Nama obat ke-${i + 1} wajib diisi.`);
        return;
      }

      const parsedDosePerPkg = Number(m.dose_per_package);
      if (!Number.isFinite(parsedDosePerPkg) || parsedDosePerPkg <= 0) {
        setFormError(`Dosis per bungkus untuk ${m.name} harus lebih dari 0.`);
        return;
      }

      const parsedStrength = m.strength.trim() ? Number(m.strength) : undefined;
      if (parsedStrength !== undefined && (!Number.isFinite(parsedStrength) || parsedStrength <= 0)) {
        setFormError(`Kekuatan sediaan untuk ${m.name} tidak valid.`);
        return;
      }

      const doseUnitTrimmed = m.dose_unit.trim() || 'mg';
      const doseUnitLower = doseUnitTrimmed.toLowerCase();
      const formUpper = (m.form.trim() || 'TAB').toUpperCase();
      const defaultUnitLabel = formUpper === 'CAP' ? 'kapsul' : 'tablet';
      const totalDose = roundSmart(parsedDosePerPkg * parsedPackages);

      const isAlreadyUnit =
        doseUnitLower === 'tablet' ||
        doseUnitLower === 'kapsul' ||
        doseUnitLower === 'kaplet' ||
        doseUnitLower === 'tab' ||
        doseUnitLower === 'cap';

      const totalRequired =
        !isAlreadyUnit && parsedStrength && parsedStrength > 0
          ? roundSmart(totalDose / parsedStrength)
          : totalDose;

      const medPayload: Medication = {
        name: m.name.trim().toUpperCase(),
        form: formUpper,
        dose_per_package: parsedDosePerPkg,
        dose_unit: doseUnitTrimmed,
        total_dose: totalDose,
        total_dose_unit: doseUnitTrimmed,
        total_required: totalRequired,
        total_required_unit: doseUnitLower === 'kapsul' ? 'kapsul' : defaultUnitLabel,
      };

      if (parsedStrength !== undefined) {
        medPayload.strength = parsedStrength;
        medPayload.strength_unit = m.strength_unit.trim() || 'mg';
      }
      if (m.display_dose.trim()) {
        medPayload.display_dose = m.display_dose.trim();
      }
      if (!isAlreadyUnit && formUpper === 'CAP' && parsedStrength) {
        medPayload.display_total_required = `${totalRequired} ekuivalen kapsul`;
        medPayload.verification_required = true;
      }

      medicationsRecord[medKey] = medPayload;
    }

    const payload: Prescription = {
      category: resolvedCategory,
      formula: formula.trim() || 'Formula 1',
      patient: {
        weight: parsedWeight,
        weight_unit: 'kg',
      },
      frequency_per_day: parsedFreq,
      dose_per_intake: parsedIntake,
      dose_unit: doseUnit.trim() || 'bungkus',
      duration_days: parsedDuration,
      total_packages: parsedPackages,
      medications: medicationsRecord,
    };

    if (parsedInterval && Number.isFinite(parsedInterval) && parsedInterval > 0) {
      payload.interval_hours = parsedInterval;
    }
    if (administrationTiming.trim()) {
      payload.administration_timing = administrationTiming.trim();
    }
    if (administrationInstruction.trim()) {
      payload.administration_instruction = administrationInstruction.trim();
    }

    try {
      setIsSubmitting(true);
      await onSave(id.trim(), payload, editingRecord?.storagePath);
      onClose();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Gagal menyimpan data resep ke Firebase.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/45 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-resep-title"
    >
      <div className="w-full sm:max-w-2xl max-h-[92vh] bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-3 bg-[#f7fafe]">
          <div>
            <h2 id="modal-resep-title" className="text-base sm:text-lg font-bold text-[#0c2653]">
              {editingRecord ? `Edit Resep ${editingRecord.id}` : 'Tambah Resep Baru'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Data tersimpan langsung ke Firebase Realtime Database
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form"
            className="w-10 h-10 rounded-full flex items-center justify-center text-slate-500 hover:text-[#0c2653] hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-5">
          {formError && (
            <div
              role="alert"
              className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs sm:text-sm text-red-800 font-medium"
            >
              {formError}
            </div>
          )}

          {/* Identitas Resep */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label htmlFor="crud-id" className="block text-xs font-semibold text-slate-600 mb-1.5">
                ID Resep
              </label>
              <input
                id="crud-id"
                type="text"
                value={id}
                onChange={(e) => setId(e.target.value.toUpperCase())}
                disabled={Boolean(editingRecord)}
                placeholder="RESEP015"
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white disabled:bg-slate-100 disabled:text-slate-500 text-sm font-mono font-semibold text-[#0c2653] focus:outline-none focus:ring-2 focus:ring-[#1c9cff]"
              />
            </div>

            <div>
              <label htmlFor="crud-category" className="block text-xs font-semibold text-slate-600 mb-1.5">
                Kategori
              </label>
              <select
                id="crud-category"
                value={categorySelect}
                onChange={(e) => setCategorySelect(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-[#0c2653] focus:outline-none focus:ring-2 focus:ring-[#1c9cff]"
              >
                {availableCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
                <option value={CUSTOM_CATEGORY_VALUE}>+ Kategori Lainnya...</option>
              </select>
            </div>

            <div>
              <label htmlFor="crud-formula" className="block text-xs font-semibold text-slate-600 mb-1.5">
                Formula
              </label>
              <input
                id="crud-formula"
                type="text"
                value={formula}
                onChange={(e) => setFormula(e.target.value)}
                placeholder="Formula 1"
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-[#0c2653] focus:outline-none focus:ring-2 focus:ring-[#1c9cff]"
              />
            </div>
          </div>

          {categorySelect === CUSTOM_CATEGORY_VALUE && (
            <div>
              <label htmlFor="crud-custom-category" className="block text-xs font-semibold text-slate-600 mb-1.5">
                Nama Kategori Baru
              </label>
              <input
                id="crud-custom-category"
                type="text"
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                placeholder="Contoh: AntiPiretik"
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-[#0c2653] focus:outline-none focus:ring-2 focus:ring-[#1c9cff]"
              />
            </div>
          )}

          {/* Parameter Pasien & Aturan Pakai */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
            <div>
              <label htmlFor="crud-weight" className="block text-xs font-semibold text-slate-600 mb-1.5">
                Berat Badan (kg)
              </label>
              <input
                id="crud-weight"
                type="number"
                step="any"
                min="1"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="21"
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm font-bold tabular-nums text-[#0c2653] focus:outline-none focus:ring-2 focus:ring-[#1c9cff]"
              />
            </div>

            <div>
              <label htmlFor="crud-freq" className="block text-xs font-semibold text-slate-600 mb-1.5">
                Frekuensi / hari
              </label>
              <input
                id="crud-freq"
                type="number"
                min="1"
                value={frequencyPerDay}
                onChange={(e) => {
                  setFrequencyPerDay(e.target.value);
                  handleAutoCalcPackages(e.target.value, dosePerIntake, durationDays);
                }}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm font-bold tabular-nums text-[#0c2653] focus:outline-none focus:ring-2 focus:ring-[#1c9cff]"
              />
            </div>

            <div>
              <label htmlFor="crud-duration" className="block text-xs font-semibold text-slate-600 mb-1.5">
                Durasi (hari)
              </label>
              <input
                id="crud-duration"
                type="number"
                min="1"
                value={durationDays}
                onChange={(e) => {
                  setDurationDays(e.target.value);
                  handleAutoCalcPackages(frequencyPerDay, dosePerIntake, e.target.value);
                }}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm font-bold tabular-nums text-[#0c2653] focus:outline-none focus:ring-2 focus:ring-[#1c9cff]"
              />
            </div>

            <div>
              <label htmlFor="crud-intake" className="block text-xs font-semibold text-slate-600 mb-1.5">
                Dosis per Minum
              </label>
              <input
                id="crud-intake"
                type="number"
                step="any"
                min="0.5"
                value={dosePerIntake}
                onChange={(e) => {
                  setDosePerIntake(e.target.value);
                  handleAutoCalcPackages(frequencyPerDay, e.target.value, durationDays);
                }}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm font-bold tabular-nums text-[#0c2653] focus:outline-none focus:ring-2 focus:ring-[#1c9cff]"
              />
            </div>

            <div>
              <label htmlFor="crud-dose-unit" className="block text-xs font-semibold text-slate-600 mb-1.5">
                Satuan Sediaan
              </label>
              <input
                id="crud-dose-unit"
                type="text"
                value={doseUnit}
                onChange={(e) => setDoseUnit(e.target.value)}
                placeholder="bungkus"
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-[#0c2653] focus:outline-none focus:ring-2 focus:ring-[#1c9cff]"
              />
            </div>

            <div>
              <label htmlFor="crud-total-pkg" className="block text-xs font-semibold text-slate-600 mb-1.5">
                Total Bungkus
              </label>
              <input
                id="crud-total-pkg"
                type="number"
                min="1"
                value={totalPackages}
                onChange={(e) => setTotalPackages(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm font-bold tabular-nums text-[#0c2653] focus:outline-none focus:ring-2 focus:ring-[#1c9cff]"
              />
            </div>
          </div>

          {/* Opsional: Interval, Waktu Minum, Instruksi */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label htmlFor="crud-interval" className="block text-xs font-semibold text-slate-600 mb-1.5">
                Interval Jam (Opsional)
              </label>
              <input
                id="crud-interval"
                type="number"
                min="1"
                value={intervalHours}
                onChange={(e) => setIntervalHours(e.target.value)}
                placeholder="12"
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm font-semibold tabular-nums text-[#0c2653] focus:outline-none focus:ring-2 focus:ring-[#1c9cff]"
              />
            </div>

            <div>
              <label htmlFor="crud-timing" className="block text-xs font-semibold text-slate-600 mb-1.5">
                Waktu Minum (Opsional)
              </label>
              <input
                id="crud-timing"
                type="text"
                value={administrationTiming}
                onChange={(e) => setAdministrationTiming(e.target.value)}
                placeholder="Post Coenam"
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-[#0c2653] focus:outline-none focus:ring-2 focus:ring-[#1c9cff]"
              />
            </div>

            <div>
              <label htmlFor="crud-instruction" className="block text-xs font-semibold text-slate-600 mb-1.5">
                Instruksi (Opsional)
              </label>
              <input
                id="crud-instruction"
                type="text"
                value={administrationInstruction}
                onChange={(e) => setAdministrationInstruction(e.target.value)}
                placeholder="Habiskan"
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-[#0c2653] focus:outline-none focus:ring-2 focus:ring-[#1c9cff]"
              />
            </div>
          </div>

          {/* Komposisi Obat */}
          <div className="pt-2 border-t border-slate-200">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="text-sm font-bold text-[#0c2653]">Komposisi Obat</h3>
                <p className="text-xs text-slate-500">
                  Isi dosis per bungkus untuk menghitung kebutuhan tablet/kapsul otomatis
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddMedication}
                className="min-h-[40px] px-3.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#0b56c5] text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Obat</span>
              </button>
            </div>

            <div className="space-y-3">
              {medications.map((med, idx) => (
                <div
                  key={`${med.key}-${idx}`}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono font-bold text-[#0b56c5]">
                      {med.key}
                    </span>
                    {medications.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveMedication(idx)}
                        className="min-h-[36px] px-2.5 rounded-lg text-red-600 hover:bg-red-50 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-12 gap-2.5">
                    <div className="col-span-8 sm:col-span-6">
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Nama Obat
                      </label>
                      <input
                        type="text"
                        value={med.name}
                        onChange={(e) => handleMedicationChange(idx, 'name', e.target.value)}
                        placeholder="PARACETAMOL"
                        className="w-full min-h-[40px] px-2.5 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-[#0c2653]"
                      />
                    </div>

                    <div className="col-span-4 sm:col-span-3">
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Bentuk
                      </label>
                      <select
                        value={med.form}
                        onChange={(e) => handleMedicationChange(idx, 'form', e.target.value)}
                        className="w-full min-h-[40px] px-2.5 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-[#0c2653]"
                      >
                        <option value="TAB">TAB</option>
                        <option value="CAP">CAP</option>
                        <option value="SYR">SYR</option>
                      </select>
                    </div>

                    <div className="col-span-6 sm:col-span-3">
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Kekuatan (mg)
                      </label>
                      <input
                        type="number"
                        step="any"
                        min="0"
                        value={med.strength}
                        onChange={(e) => handleMedicationChange(idx, 'strength', e.target.value)}
                        placeholder="500"
                        className="w-full min-h-[40px] px-2.5 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm font-semibold tabular-nums text-[#0c2653]"
                      />
                    </div>

                    <div className="col-span-6 sm:col-span-4">
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Dosis / bungkus
                      </label>
                      <input
                        type="number"
                        step="any"
                        min="0"
                        value={med.dose_per_package}
                        onChange={(e) =>
                          handleMedicationChange(idx, 'dose_per_package', e.target.value)
                        }
                        placeholder="250"
                        className="w-full min-h-[40px] px-2.5 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm font-semibold tabular-nums text-[#0c2653]"
                      />
                    </div>

                    <div className="col-span-5 sm:col-span-3">
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Satuan Dosis
                      </label>
                      <select
                        value={med.dose_unit}
                        onChange={(e) => handleMedicationChange(idx, 'dose_unit', e.target.value)}
                        className="w-full min-h-[40px] px-2.5 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-[#0c2653]"
                      >
                        <option value="mg">mg</option>
                        <option value="tablet">tablet</option>
                        <option value="kapsul">kapsul</option>
                        <option value="ml">ml</option>
                      </select>
                    </div>

                    <div className="col-span-7 sm:col-span-5">
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Tampilan Dosis (Opsional)
                      </label>
                      <input
                        type="text"
                        value={med.display_dose}
                        onChange={(e) => handleMedicationChange(idx, 'display_dose', e.target.value)}
                        placeholder="Contoh: 1/2 tablet"
                        className="w-full min-h-[40px] px-2.5 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm text-[#0c2653]"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sticky Footer Actions */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="min-h-[44px] px-5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="min-h-[44px] px-6 rounded-xl bg-gradient-to-b from-[#1f9bff] to-[#0062de] hover:from-[#36a6ff] hover:to-[#0055c4] disabled:opacity-60 text-white text-sm font-bold shadow-md shadow-blue-600/20 transition-all cursor-pointer"
            >
              {isSubmitting
                ? 'Menyimpan...'
                : editingRecord
                  ? 'Simpan Perubahan'
                  : 'Simpan Resep'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
