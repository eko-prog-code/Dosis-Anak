import { useEffect, useMemo, useState } from 'react';
import { PrescriptionDispenser } from './components/PrescriptionDispenser';
import { PrescriptionManager } from './components/PrescriptionManager';
import {
  DEFAULT_CATEGORIES,
  deletePrescription,
  getNextPrescriptionId,
  savePrescription,
  subscribePrescriptions,
  syncInitialPrescriptions,
} from './services/firebase';
import type { Prescription, PrescriptionRecord } from './types/prescription';

export default function App() {
  const [prescriptions, setPrescriptions] = useState<PrescriptionRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<string>(DEFAULT_CATEGORIES[0]);
  const [weightInput, setWeightInput] = useState<string>('14');

  const [dispensedCategory, setDispensedCategory] = useState<string>(DEFAULT_CATEGORIES[0]);
  const [dispensedWeight, setDispensedWeight] = useState<number | null>(null);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isPaperOut, setIsPaperOut] = useState<boolean>(false);
  const [printCycleId, setPrintCycleId] = useState<number>(0);

  useEffect(() => {
    let isMounted = true;

    syncInitialPrescriptions().catch((err) => {
      console.warn('Sinkronisasi awal RTDB:', err);
    });

    const unsubscribe = subscribePrescriptions(
      (records) => {
        if (!isMounted) return;
        setPrescriptions(records);
        setIsLoading(false);
        setErrorMessage(null);

        const allCats = Array.from(
          new Set([...DEFAULT_CATEGORIES, ...records.map((r) => r.category)]),
        );
        setSelectedCategory((prev) => (allCats.includes(prev) ? prev : allCats[0]));
      },
      (err) => {
        if (!isMounted) return;
        setIsLoading(false);
        setErrorMessage(err.message || 'Gagal memuat data resep dari Firebase.');
      },
    );

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const categories = useMemo(
    () =>
      Array.from(
        new Set([...DEFAULT_CATEGORIES, ...prescriptions.map((item) => item.category)]),
      ),
    [prescriptions],
  );

  const matchingPrescriptions = useMemo(() => {
    if (dispensedWeight === null) return [];
    return prescriptions
      .filter(
        (item) =>
          item.category === dispensedCategory &&
          Number(item.patient.weight) === Number(dispensedWeight),
      )
      .sort((a, b) => {
        const formulaCompare = a.formula.localeCompare(b.formula, 'id', { numeric: true });
        if (formulaCompare !== 0) return formulaCompare;
        return a.id.localeCompare(b.id, 'id', { numeric: true });
      });
  }, [prescriptions, dispensedCategory, dispensedWeight]);

  const suggestedId = useMemo(
    () => getNextPrescriptionId(prescriptions),
    [prescriptions],
  );

  const triggerDispense = (category: string, weight: number, formulaIndex = 0) => {
    setDispensedCategory(category);
    setDispensedWeight(weight);
    setActiveIndex(formulaIndex);
    setIsPaperOut(true);
    setPrintCycleId((prev) => prev + 1);
  };

  const handleOpen = () => {
    const parsedWeight = Number(weightInput);
    if (!Number.isFinite(parsedWeight) || parsedWeight <= 0) {
      setDispensedCategory(selectedCategory);
      setDispensedWeight(-1);
      setActiveIndex(0);
      setIsPaperOut(true);
      setPrintCycleId((prev) => prev + 1);
      return;
    }
    triggerDispense(selectedCategory, parsedWeight, 0);
  };

  const handlePrev = () => {
    if (activeIndex <= 0) return;
    setActiveIndex((prev) => prev - 1);
    setPrintCycleId((prev) => prev + 1);
  };

  const handleNext = () => {
    if (activeIndex >= matchingPrescriptions.length - 1) return;
    setActiveIndex((prev) => prev + 1);
    setPrintCycleId((prev) => prev + 1);
  };

  const handleCategoryChange = (newCategory: string) => {
    setSelectedCategory(newCategory);
    const weightsForCategory = prescriptions
      .filter((item) => item.category === newCategory)
      .map((item) => item.patient.weight)
      .sort((a, b) => a - b);
    if (weightsForCategory.length > 0 && !weightsForCategory.includes(Number(weightInput))) {
      setWeightInput(String(weightsForCategory[0]));
    }
  };

  const handleSavePrescription = async (
    id: string,
    payload: Prescription,
    existingStoragePath?: string,
  ) => {
    await savePrescription(id, payload, existingStoragePath);
  };

  const handleDeletePrescription = async (record: PrescriptionRecord) => {
    await deletePrescription(record);
  };

  const handlePrintFromManager = (record: PrescriptionRecord) => {
    const sameGroup = prescriptions
      .filter(
        (item) =>
          item.category === record.category &&
          Number(item.patient.weight) === Number(record.patient.weight),
      )
      .sort((a, b) => {
        const formulaCompare = a.formula.localeCompare(b.formula, 'id', { numeric: true });
        if (formulaCompare !== 0) return formulaCompare;
        return a.id.localeCompare(b.id, 'id', { numeric: true });
      });

    const targetIndex = Math.max(
      0,
      sameGroup.findIndex((item) => item.id === record.id),
    );

    setSelectedCategory(record.category);
    setWeightInput(String(record.patient.weight));
    triggerDispense(record.category, record.patient.weight, targetIndex);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_#fafdff_0%,_#e8f1fb_55%,_#dce8f6_100%)] text-[#0f2447] flex flex-col">
      <header className="w-full border-b border-slate-200/70 bg-white/60 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <a
            href="/"
            className="text-base sm:text-lg font-bold tracking-tight text-[#0c2653] whitespace-nowrap shrink-0"
          >
            MedicTech
          </a>
          <p className="text-xs text-slate-500 font-medium whitespace-nowrap tabular-nums">
            {isLoading ? 'Memuat resep...' : `${prescriptions.length} Resep Tersimpan`}
          </p>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-3 sm:px-6 py-5 sm:py-10 flex flex-col items-center justify-start">
        {errorMessage && (
          <div
            role="alert"
            className="w-full max-w-[420px] mb-6 rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800 flex items-center justify-between gap-3"
          >
            <span>{errorMessage}</span>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Muat Ulang
            </button>
          </div>
        )}

        <PrescriptionDispenser
          categories={categories}
          selectedCategory={selectedCategory}
          onCategoryChange={handleCategoryChange}
          weightInput={weightInput}
          onWeightInputChange={setWeightInput}
          matchingPrescriptions={matchingPrescriptions}
          activeIndex={activeIndex}
          isPaperOut={isPaperOut}
          printCycleId={printCycleId}
          isLoading={isLoading}
          onOpen={handleOpen}
          onPrev={handlePrev}
          onNext={handleNext}
        />

        <PrescriptionManager
          prescriptions={prescriptions}
          categories={categories}
          isLoading={isLoading}
          suggestedId={suggestedId}
          onSavePrescription={handleSavePrescription}
          onDeletePrescription={handleDeletePrescription}
          onPrintRecord={handlePrintFromManager}
        />
      </main>
    </div>
  );
}
