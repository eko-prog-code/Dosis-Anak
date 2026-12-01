import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Printer } from 'lucide-react';
import type { PrescriptionRecord } from '../types/prescription';
import { PrescriptionPaper } from './PrescriptionPaper';

interface PrescriptionDispenserProps {
  categories: string[];
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  weightInput: string;
  onWeightInputChange: (value: string) => void;
  availableWeights: number[];
  matchingPrescriptions: PrescriptionRecord[];
  activeIndex: number;
  isPaperOut: boolean;
  printCycleId: number;
  isLoading: boolean;
  onOpen: () => void;
  onPrev: () => void;
  onNext: () => void;
  onQuickSelectWeight: (weight: number) => void;
}

export function PrescriptionDispenser({
  categories,
  selectedCategory,
  onCategoryChange,
  weightInput,
  onWeightInputChange,
  availableWeights,
  matchingPrescriptions,
  activeIndex,
  isPaperOut,
  printCycleId,
  isLoading,
  onOpen,
  onPrev,
  onNext,
  onQuickSelectWeight,
}: PrescriptionDispenserProps) {
  const prefersReducedMotion = useReducedMotion();

  const activePrescription =
    matchingPrescriptions.length > 0
      ? matchingPrescriptions[Math.min(activeIndex, matchingPrescriptions.length - 1)]
      : null;

  const hasMatchingPaper = isPaperOut && matchingPrescriptions.length > 0;
  const canGoPrev = activeIndex > 0;
  const canGoNext = activeIndex < matchingPrescriptions.length - 1;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onOpen();
  };

  return (
    <div className="w-full max-w-[420px] mx-auto select-none">
      {/* UPPER DISPENSER DECK */}
      <div className="relative z-30 rounded-t-[32px] bg-gradient-to-b from-[#fefeff] to-[#edf3fb] pt-3.5 px-3 sm:px-3.5 pb-4 shadow-[0_-4px_20px_rgba(255,255,255,0.9)] border-t border-x border-white">
        {/* Inner Recessed Ice-Blue Control Deck */}
        <form
          onSubmit={handleSubmit}
          className="rounded-[24px] bg-gradient-to-b from-[#d8e8ff] via-[#e4effe] to-[#eef5ff] px-3.5 sm:px-4 pt-4 pb-5 border border-[#c7dcfa]/80 shadow-[inset_0_2px_6px_rgba(255,255,255,0.85)]"
        >
          <div className="grid grid-cols-12 gap-3">
            {/* Kategori Input */}
            <div className="col-span-7">
              <label
                htmlFor="kategori-select"
                className="flex items-center gap-2 mb-2 cursor-pointer"
              >
                <span
                  className="w-7 h-7 rounded-lg bg-gradient-to-b from-[#1c9cff] to-[#0066e6] flex items-center justify-center shadow-sm shrink-0"
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 20 20" className="w-4 h-4 fill-white">
                    <rect x="8.2" y="3.5" width="3.6" height="13" rx="1" />
                    <rect x="3.5" y="8.2" width="13" height="3.6" rx="1" />
                  </svg>
                </span>
                <span className="text-[13px] sm:text-sm font-bold text-[#0c2653] tracking-tight">
                  Kategori
                </span>
              </label>
              <div className="relative">
                <select
                  id="kategori-select"
                  value={selectedCategory}
                  onChange={(e) => onCategoryChange(e.target.value)}
                  disabled={isLoading || categories.length === 0}
                  className="w-full min-h-[44px] pl-3 pr-8 rounded-xl bg-white border border-slate-300/80 text-[#0c2653] text-xs sm:text-[13px] font-semibold shadow-[inset_0_1px_2px_rgba(15,36,71,0.06)] focus:outline-none focus:ring-2 focus:ring-[#1c9cff] focus:border-[#0066e6] appearance-none cursor-pointer truncate transition-shadow"
                >
                  {categories.length === 0 ? (
                    <option value="">Memuat...</option>
                  ) : (
                    categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))
                  )}
                </select>
                <svg
                  viewBox="0 0 20 20"
                  className="w-4 h-4 text-[#0c2653] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M6 8l4 4 4-4" />
                </svg>
              </div>
            </div>

            {/* Berat Badan Input */}
            <div className="col-span-5">
              <label
                htmlFor="berat-badan-input"
                className="flex items-center gap-1.5 mb-2 cursor-pointer"
              >
                <span className="w-7 h-7 flex items-center justify-center shrink-0" aria-hidden="true">
                  <svg viewBox="0 0 28 28" className="w-7 h-7">
                    <path
                      d="M10.5 7.5a3.5 3.5 0 0 1 7 0v1.8h2.6c1.2 0 2.2.8 2.5 2l1.8 8.2c.4 1.8-.9 3.5-2.8 3.5H6.4c-1.9 0-3.2-1.7-2.8-3.5l1.8-8.2c.3-1.2 1.3-2 2.5-2h2.6V7.5Z"
                      fill="#0b76e8"
                    />
                    <circle cx="14" cy="7.2" r="1.4" fill="#dcebff" />
                    <text
                      x="14"
                      y="18.5"
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize="7"
                      fontWeight="800"
                      fontFamily="sans-serif"
                    >
                      KG
                    </text>
                  </svg>
                </span>
                <span className="text-[13px] sm:text-sm font-bold text-[#0c2653] tracking-tight whitespace-nowrap">
                  Berat Badan
                </span>
              </label>
              <div className="relative flex items-center">
                <input
                  id="berat-badan-input"
                  type="number"
                  inputMode="decimal"
                  min="1"
                  step="any"
                  value={weightInput}
                  onChange={(e) => onWeightInputChange(e.target.value)}
                  placeholder="14"
                  className="w-full min-h-[44px] pl-3 pr-8 rounded-xl bg-white border border-slate-300/80 text-[#0c2653] text-base font-bold tabular-nums shadow-[inset_0_1px_2px_rgba(15,36,71,0.06)] focus:outline-none focus:ring-2 focus:ring-[#1c9cff] focus:border-[#0066e6] transition-shadow"
                />
                <span className="absolute right-3 text-xs font-semibold text-slate-400 pointer-events-none">
                  kg
                </span>
              </div>
            </div>
          </div>

          {/* Quick Weight Selector */}
          {availableWeights.length > 0 && (
            <div className="mt-2.5 flex items-center justify-end gap-2 text-[11px] text-slate-500">
              <span>Tersedia:</span>
              <div className="flex items-center gap-1.5">
                {availableWeights.map((w) => {
                  const isSelected = Number(weightInput) === w;
                  return (
                    <button
                      key={w}
                      type="button"
                      onClick={() => onQuickSelectWeight(w)}
                      className={`px-2.5 py-1 rounded-md font-semibold tabular-nums transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#0b56c5] text-white'
                          : 'bg-white/85 text-[#0c2653] hover:bg-white border border-slate-200/80'
                      }`}
                    >
                      {w} kg
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Open Row: Round Pre Button (Left) + Open Button (Center) + Round Next Button (Right) */}
          <div className="mt-4 flex items-center justify-center gap-3">
            <AnimatePresence>
              {hasMatchingPaper && (
                <motion.button
                  key="btn-pre"
                  type="button"
                  onClick={onPrev}
                  disabled={!canGoPrev}
                  aria-label="Button Pre - Formula Sebelumnya"
                  title="Sebelumnya (Pre)"
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.75, x: 10 }}
                  animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, x: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.75, x: 10 }}
                  transition={{ duration: 0.22 }}
                  className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center border shrink-0 transition-all duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-300 ${
                    canGoPrev
                      ? 'bg-white hover:bg-blue-50 active:scale-95 text-[#0b56c5] border-blue-200 shadow-[0_6px_14px_-4px_rgba(12,38,83,0.22)] cursor-pointer'
                      : 'bg-white/60 text-slate-300 border-slate-200/80 cursor-not-allowed'
                  }`}
                >
                  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current -translate-x-0.5" aria-hidden="true">
                    <path d="M15.5 5.5L6.5 12l9 6.5V5.5z" />
                  </svg>
                </motion.button>
              )}
            </AnimatePresence>

            <button
              type="submit"
              disabled={isLoading}
              className="min-h-[48px] px-7 sm:px-8 rounded-full bg-gradient-to-b from-[#23a4ff] via-[#0a82f5] to-[#005ad6] hover:from-[#37aeff] hover:to-[#0252c4] active:scale-[0.97] disabled:opacity-60 text-white font-bold text-base tracking-wide flex items-center justify-center gap-2 shadow-[0_12px_22px_-6px_rgba(0,95,214,0.55),inset_0_1px_1px_rgba(255,255,255,0.45)] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-300 whitespace-nowrap shrink-0"
            >
              <Printer className="w-5 h-5 stroke-[2.3]" aria-hidden="true" />
              <span>Open</span>
            </button>

            <AnimatePresence>
              {hasMatchingPaper && (
                <motion.button
                  key="btn-next"
                  type="button"
                  onClick={onNext}
                  disabled={!canGoNext}
                  aria-label="Button Next - Formula Berikutnya"
                  title="Berikutnya (Next)"
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.75, x: -10 }}
                  animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, x: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.75, x: -10 }}
                  transition={{ duration: 0.22 }}
                  className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center border shrink-0 transition-all duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-300 ${
                    canGoNext
                      ? 'bg-white hover:bg-blue-50 active:scale-95 text-[#0b56c5] border-blue-200 shadow-[0_6px_14px_-4px_rgba(12,38,83,0.22)] cursor-pointer'
                      : 'bg-white/60 text-slate-300 border-slate-200/80 cursor-not-allowed'
                  }`}
                >
                  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current translate-x-0.5" aria-hidden="true">
                    <path d="M8.5 5.5L17.5 12l-9 6.5V5.5z" />
                  </svg>
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </form>
      </div>

      {/* LOWER DISPENSER BODY + UNIFIED BLACK RECTANGLE SLOT + EMERGING PAPER */}
      <div className="relative min-h-[240px] sm:min-h-[260px]">
        {/* Background Machine Layer (z-10): Unified Slot + Lower White Body */}
        <div className="absolute inset-x-0 top-0 z-10 rounded-b-[32px] bg-gradient-to-b from-[#edf3fb] via-[#f4f7fc] to-[#dde6f3] px-3 sm:px-3.5 border-x border-b border-white shadow-[0_28px_48px_-16px_rgba(12,38,83,0.22)]">
          {/* Unified Black Rounded-Rectangle Slot */}
          <div className="mx-0.5">
            <div className="h-[48px] rounded-[18px] bg-gradient-to-b from-[#2b313d] via-[#171b22] to-[#11151b] p-[8px] border border-[#3a4250]/70 shadow-[inset_0_4px_10px_rgba(0,0,0,0.92),0_2px_0_rgba(255,255,255,0.95)]">
              <div className="h-full w-full rounded-[10px] bg-[#06080b] shadow-[inset_0_4px_8px_rgba(0,0,0,0.98)]" />
            </div>
          </div>

          {/* Lower White Dispenser Front */}
          <div className="h-[192px] sm:h-[212px] flex flex-col items-center justify-center px-6 text-center">
            {!isPaperOut && (
              <p className="text-xs font-medium text-slate-400">
                {isLoading
                  ? 'Menghubungkan ke database resep...'
                  : 'Pilih kategori & berat badan, lalu tekan Open'}
              </p>
            )}
          </div>
        </div>

        {/* Paper Exit Chute (z-20): Starts inside the dark throat of the unified slot while keeping both rounded ends intact */}
        <div className="relative z-20 pt-[16px] px-[24px] sm:px-[28px] pointer-events-auto">
          <div className={`overflow-hidden ${isPaperOut ? 'pb-8' : 'pb-0'}`}>
            <AnimatePresence mode="wait">
              {isPaperOut && (
                <motion.div
                  key={printCycleId}
                  initial={prefersReducedMotion ? { opacity: 0 } : { y: '-104%', opacity: 0.98 }}
                  animate={prefersReducedMotion ? { opacity: 1 } : { y: '0%', opacity: 1 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : {
                          y: '-104%',
                          opacity: 0.6,
                          transition: { duration: 0.45, ease: [0.4, 0, 0.2, 1] },
                        }
                  }
                  transition={
                    prefersReducedMotion
                      ? { duration: 0.2 }
                      : {
                          duration: 3.1,
                          ease: [0.22, 0.45, 0.35, 1],
                        }
                  }
                  className="origin-top will-change-transform"
                >
                  <PrescriptionPaper
                    prescription={activePrescription}
                    category={selectedCategory}
                    weightInput={weightInput}
                    availableWeights={availableWeights}
                    totalFormulas={matchingPrescriptions.length}
                    activeFormulaIndex={activeIndex}
                    onPickWeight={onQuickSelectWeight}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
