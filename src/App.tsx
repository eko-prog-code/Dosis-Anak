import { useEffect, useMemo, useState } from 'react';
import { PrescriptionDispenser } from './components/PrescriptionDispenser';
import { subscribePrescriptions, syncInitialPrescriptions } from './services/firebase';
import type { PrescriptionRecord } from './types/prescription';

export default function App() {
  const [prescriptions, setPrescriptions] = useState<PrescriptionRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<string>('Obat Batuk Pilek');
  const [weightInput, setWeightInput] = useState<string>('14');

  const [dispensedCategory, setDispensedCategory] = useState<string>('Obat Batuk Pilek');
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

        if (records.length > 0) {
          const uniqueCategories = Array.from(new Set(records.map((r) => r.category)));
          setSelectedCategory((prev) =>
            uniqueCategories.includes(prev) ? prev : uniqueCategories[0],
          );
        }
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
    () => Array.from(new Set(prescriptions.map((item) => item.category))),
    [prescriptions],
  );

  const availableWeights = useMemo(() => {
    const weights = prescriptions
      .filter((item) => item.category === selectedCategory)
      .map((item) => item.patient.weight);
    return Array.from(new Set(weights)).sort((a, b) => a - b);
  }, [prescriptions, selectedCategory]);

  const matchingPrescriptions = useMemo(() => {
    if (dispensedWeight === null) return [];
    return prescriptions.filter(
      (item) =>
        item.category === dispensedCategory &&
        Number(item.patient.weight) === Number(dispensedWeight),
    );
  }, [prescriptions, dispensedCategory, dispensedWeight]);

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

  const handleQuickSelectWeight = (weight: number) => {
    setWeightInput(String(weight));
    triggerDispense(selectedCategory, weight, 0);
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
            className="w-full max-w-[400px] mb-6 rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800 flex items-center justify-between gap-3"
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
          availableWeights={availableWeights}
          matchingPrescriptions={matchingPrescriptions}
          activeIndex={activeIndex}
          isPaperOut={isPaperOut}
          printCycleId={printCycleId}
          isLoading={isLoading}
          onOpen={handleOpen}
          onPrev={handlePrev}
          onNext={handleNext}
          onQuickSelectWeight={handleQuickSelectWeight}
        />
      </main>
    </div>
  );
}
