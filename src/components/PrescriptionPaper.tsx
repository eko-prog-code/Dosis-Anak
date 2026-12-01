import type { Medication, PrescriptionRecord } from '../types/prescription';
import { DoctorAvatar } from './DoctorAvatar';

interface PrescriptionPaperProps {
  prescription: PrescriptionRecord | null;
  category: string;
  weightInput: string;
  availableWeights: number[];
  totalFormulas: number;
  activeFormulaIndex: number;
  onPickWeight: (weight: number) => void;
}

function formatMedicationHeader(med: Medication): string {
  const parts = [med.name, med.form];
  if (med.strength !== undefined && med.strength_unit) {
    parts.push(`${med.strength} ${med.strength_unit}`);
  }
  return parts.join(' ');
}

function formatMedicationDose(med: Medication): string {
  if (med.display_dose && med.display_dose.trim().length > 0) {
    return med.display_dose;
  }
  return `${med.dose_per_package} ${med.dose_unit}`;
}

function formatCleanNumber(value: number): string {
  const rounded = Math.round(value * 1000) / 1000;
  return Number.isInteger(rounded) ? String(rounded) : String(rounded);
}

/**
 * Menghitung jumlah tablet/kapsul yang dibutuhkan untuk membuat resep racikan
 * menggunakan variabel `dose_per_package` dan `total_packages`.
 */
function calculateRequiredUnits(
  med: Medication,
  totalPackages: number,
): { amountText: string; unitLabel: string } {
  const unitLabel = med.form?.toUpperCase() === 'CAP' ? 'kapsul' : 'tablet';
  const doseUnitLower = (med.dose_unit || '').toLowerCase();
  const isAlreadyUnitCount =
    doseUnitLower === 'tablet' ||
    doseUnitLower === 'kapsul' ||
    doseUnitLower === 'kaplet' ||
    doseUnitLower === 'tab' ||
    doseUnitLower === 'cap';

  const totalDose = med.dose_per_package * totalPackages;

  if (!isAlreadyUnitCount && med.strength && med.strength > 0) {
    const requiredUnits = totalDose / med.strength;
    return {
      amountText: formatCleanNumber(requiredUnits),
      unitLabel,
    };
  }

  return {
    amountText: formatCleanNumber(totalDose),
    unitLabel: doseUnitLower === 'kapsul' ? 'kapsul' : unitLabel,
  };
}

export function PrescriptionPaper({
  prescription,
  category,
  weightInput,
  availableWeights,
  totalFormulas,
  activeFormulaIndex,
  onPickWeight,
}: PrescriptionPaperProps) {
  if (!prescription) {
    return (
      <div className="relative bg-gradient-to-b from-[#e8eff9] via-white to-[#f6f9fd] text-[#0c2653] rounded-b-2xl shadow-[0_22px_44px_-14px_rgba(12,38,83,0.28)] border-x border-b border-slate-200/80 overflow-hidden">
        {/* Top margin seated inside the dark printer slot */}
        <div className="h-9 bg-gradient-to-b from-slate-900/35 via-slate-900/10 to-transparent pointer-events-none" />
        <div className="px-5 sm:px-6 pb-7">
          <div className="flex items-center gap-3.5 pb-4 border-b-2 border-[#0b56c5]">
            <DoctorAvatar />
            <div className="min-w-0">
              <h2 className="text-lg sm:text-[21px] font-bold tracking-tight text-[#0c2653] leading-tight">
                Eko Setiaji
              </h2>
              <p className="text-xs sm:text-sm italic text-[#1a3e72] font-medium mt-0.5">
                Founder MedicTech
              </p>
            </div>
          </div>

          <div className="py-6 text-center space-y-3">
            <p className="text-sm font-semibold text-[#0c2653]">
              Resep tidak ditemukan untuk berat badan {weightInput || '—'} kg
            </p>
            <p className="text-xs text-slate-600 leading-relaxed">
              Belum ada formula tersimpan di kategori{' '}
              <span className="font-medium text-slate-800">{category}</span> untuk berat tersebut.
            </p>
            {availableWeights.length > 0 && (
              <div className="pt-2">
                <p className="text-xs text-slate-500 mb-2.5">Pilih berat badan yang tersedia:</p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {availableWeights.map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => onPickWeight(w)}
                      className="min-h-[42px] px-4 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 active:scale-[0.97] text-[#0b56c5] font-semibold text-xs border border-blue-200 transition-all tabular-nums cursor-pointer"
                    >
                      {w} kg
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  const medicationEntries = Object.entries(prescription.medications || {}).sort(([keyA], [keyB]) =>
    keyA.localeCompare(keyB, 'en', { numeric: true }),
  );

  return (
    <article
      aria-label={`Kertas Resep ${prescription.formula}`}
      className="relative bg-gradient-to-b from-[#e8eff9] via-white to-[#f6f9fd] text-[#0c2653] rounded-b-2xl shadow-[0_24px_46px_-14px_rgba(12,38,83,0.3)] border-x border-b border-slate-200/80 overflow-hidden"
    >
      {/* Top margin seated inside the dark printer slot so Doctor Header clears the slot lip */}
      <div className="h-9 bg-gradient-to-b from-slate-900/35 via-slate-900/10 to-transparent pointer-events-none" />

      <div className="px-5 sm:px-6 pb-7">
        {/* Doctor Header */}
        <div className="flex items-center gap-3.5 pb-4 border-b-2 border-[#0b56c5]">
          <DoctorAvatar />
          <div className="min-w-0">
            <h2 className="text-lg sm:text-[21px] font-bold tracking-tight text-[#0c2653] leading-tight">
              Eko Setiaji
            </h2>
            <p className="text-xs sm:text-sm italic text-[#1a3e72] font-medium mt-0.5">
              Founder MedicTech
            </p>
          </div>
        </div>

        {/* Clean Per-Line Info + Classic R/ Symbol */}
        <div className="flex items-start justify-between gap-4 pt-4 pb-3">
          <div className="space-y-1 text-[13px] leading-snug tabular-nums">
            <p className="font-bold text-[#0c2653]">{prescription.category}</p>
            <p className="font-medium text-slate-600">
              {prescription.formula} ({activeFormulaIndex + 1}/{totalFormulas})
            </p>
            <p className="font-medium text-slate-600">
              BB: {prescription.patient.weight} {prescription.patient.weight_unit}
            </p>
          </div>
          <span
            className="font-serif text-[36px] sm:text-[40px] font-bold text-[#0c2653] leading-none select-none shrink-0 pt-0.5"
            aria-hidden="true"
          >
            R/
          </span>
        </div>

        {/* Medications List */}
        <div className="mt-1 border-t border-slate-200/90 divide-y divide-dashed divide-slate-200">
          {medicationEntries.map(([medKey, med]) => {
            const required = calculateRequiredUnits(med, prescription.total_packages);

            return (
              <div key={medKey} className="py-3 space-y-1.5">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-[14px] sm:text-[15px] font-bold text-[#0c2653] tracking-tight leading-snug">
                    {formatMedicationHeader(med)}
                  </p>
                  <p className="font-mono text-[13px] font-bold text-[#0b56c5] tabular-nums whitespace-nowrap shrink-0">
                    {formatMedicationDose(med)}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="text-slate-500">Kebutuhan racikan</span>
                  <span className="font-semibold text-[#0c2653] tabular-nums whitespace-nowrap">
                    {required.amountText} {required.unitLabel}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Compounding & Signa Instructions (Per-Line Mobile-Friendly Rows) */}
        <div className="mt-2 pt-3.5 border-t border-slate-200/90 space-y-2.5 text-[13px] text-slate-700">
          <div className="flex items-center justify-between gap-3 tabular-nums">
            <span className="text-slate-500">Sediaan</span>
            <span className="font-semibold text-[#0c2653] text-right">
              m.f. pulv. dtd No. {prescription.total_packages} ({prescription.total_packages}{' '}
              {prescription.dose_unit})
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 tabular-nums">
            <span className="text-slate-500">Aturan Pakai</span>
            <span className="font-semibold text-[#0c2653] text-right">
              {prescription.frequency_per_day} × sehari {prescription.dose_per_intake}{' '}
              {prescription.dose_unit}
              {prescription.interval_hours ? ` (tiap ${prescription.interval_hours} jam)` : ''}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 tabular-nums">
            <span className="text-slate-500">Durasi</span>
            <span className="font-semibold text-[#0c2653] text-right">
              {prescription.duration_days} hari
            </span>
          </div>

          {prescription.administration_timing && (
            <div className="flex items-center justify-between gap-3">
              <span className="text-slate-500">Waktu Minum</span>
              <span className="font-semibold italic text-[#0b56c5] text-right">
                {prescription.administration_timing}
              </span>
            </div>
          )}

          {prescription.administration_instruction && (
            <div className="flex items-center justify-between gap-3">
              <span className="text-slate-500">Instruksi</span>
              <span className="font-bold text-[#0b56c5] text-right">
                {prescription.administration_instruction}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Subtle bottom paper edge */}
      <div className="h-2.5 bg-gradient-to-t from-slate-200/55 to-transparent" />
    </article>
  );
}
