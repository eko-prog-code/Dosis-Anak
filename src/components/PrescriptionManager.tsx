import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronDown, Pencil, Plus, Printer, Search, Trash2 } from 'lucide-react';
import type { Prescription, PrescriptionRecord } from '../types/prescription';
import { PrescriptionFormModal } from './PrescriptionFormModal';

interface PrescriptionManagerProps {
  prescriptions: PrescriptionRecord[];
  categories: string[];
  isLoading: boolean;
  suggestedId: string;
  onSavePrescription: (
    id: string,
    payload: Prescription,
    existingStoragePath?: string,
  ) => Promise<void>;
  onDeletePrescription: (record: PrescriptionRecord) => Promise<void>;
  onPrintRecord: (record: PrescriptionRecord) => void;
}

export function PrescriptionManager({
  prescriptions,
  categories,
  isLoading,
  suggestedId,
  onSavePrescription,
  onDeletePrescription,
  onPrintRecord,
}: PrescriptionManagerProps) {
  const prefersReducedMotion = useReducedMotion();
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<PrescriptionRecord | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return prescriptions.filter((item) => {
      if (categoryFilter !== 'ALL' && item.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      const medNames = Object.values(item.medications || {})
        .map((m) => m.name.toLowerCase())
        .join(' ');
      return (
        item.id.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.formula.toLowerCase().includes(q) ||
        String(item.patient?.weight ?? '').includes(q) ||
        medNames.includes(q)
      );
    });
  }, [prescriptions, categoryFilter, searchQuery]);

  const handleOpenCreate = () => {
    setEditingRecord(null);
    setFeedback(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (record: PrescriptionRecord) => {
    setEditingRecord(record);
    setFeedback(null);
    setIsModalOpen(true);
  };

  const handleSave = async (
    id: string,
    payload: Prescription,
    existingStoragePath?: string,
  ) => {
    await onSavePrescription(id, payload, existingStoragePath);
    setIsExpanded(true);
    setFeedback({
      type: 'success',
      text: editingRecord
        ? `Resep ${id} berhasil diperbarui di Firebase.`
        : `Resep ${id} berhasil ditambahkan ke Firebase.`,
    });
  };

  const handleConfirmDelete = async (record: PrescriptionRecord) => {
    try {
      setDeletingId(record.id);
      setFeedback(null);
      await onDeletePrescription(record);
      setPendingDeleteId(null);
      setFeedback({
        type: 'success',
        text: `Resep ${record.id} telah dihapus dari Firebase.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menghapus resep dari Firebase.',
      });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section
      aria-label="Kelola Data Resep Firebase"
      className="w-full max-w-2xl mx-auto mt-10 pb-10"
    >
      <div className="rounded-[28px] bg-white/85 backdrop-blur-md border border-white shadow-[0_20px_44px_-18px_rgba(12,38,83,0.18)] p-4 sm:p-6">
        {/* Header Row */}
        <div
          className={`flex items-center justify-between gap-3 ${
            isExpanded ? 'pb-4 border-b border-slate-200/80' : ''
          }`}
        >
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-expanded={isExpanded}
            aria-controls="crud-prescription-list-panel"
            className="min-w-0 flex-1 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1c9cff] rounded-xl py-0.5"
          >
            <h2 className="text-base sm:text-xl font-bold text-[#0c2653] tracking-tight truncate">
              Kelola Data Resep
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5 tabular-nums truncate">
              {prescriptions.length} data tersimpan di Firebase
            </p>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleOpenCreate}
              className="min-h-[44px] px-3.5 sm:px-4 py-2 rounded-xl bg-gradient-to-b from-[#1f9bff] to-[#0062de] hover:from-[#36a6ff] hover:to-[#0055c4] active:scale-[0.98] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 shadow-md shadow-blue-600/20 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
              <span>Tambah</span>
              <span className="hidden sm:inline">Resep</span>
            </button>

            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              aria-expanded={isExpanded}
              aria-controls="crud-prescription-list-panel"
              aria-label={isExpanded ? 'Tutup list obat' : 'Tampilkan list obat'}
              title={isExpanded ? 'Tutup list obat' : 'Tampilkan list obat'}
              className="w-11 h-11 rounded-xl bg-slate-100 hover:bg-slate-200/80 active:scale-[0.97] text-[#0c2653] flex items-center justify-center transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1c9cff]"
            >
              <ChevronDown
                className={`w-5 h-5 transition-transform duration-200 ${
                  isExpanded ? 'rotate-180' : 'rotate-0'
                }`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        {/* Collapsible Content */}
        <AnimatePresence initial={false}>
          {isExpanded && (
            <motion.div
              id="crud-prescription-list-panel"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, height: 'auto' }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              {/* Feedback Banner */}
              {feedback && (
                <div
                  role="status"
                  className={`mt-4 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-medium border flex items-center justify-between gap-3 ${
                    feedback.type === 'success'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-red-50 border-red-200 text-red-800'
                  }`}
                >
                  <span>{feedback.text}</span>
                  <button
                    type="button"
                    onClick={() => setFeedback(null)}
                    className="text-xs font-bold underline shrink-0 cursor-pointer"
                  >
                    Tutup
                  </button>
                </div>
              )}

              {/* Filter Controls */}
              <div className="mt-4 space-y-3">
                <div className="relative">
                  <Search
                    className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari nama obat, ID, kategori, atau berat (kg)..."
                    className="w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-[#0c2653] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1c9cff]"
                  />
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  <button
                    type="button"
                    onClick={() => setCategoryFilter('ALL')}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      categoryFilter === 'ALL'
                        ? 'bg-[#0c2653] text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                    }`}
                  >
                    Semua ({prescriptions.length})
                  </button>
                  {categories.map((cat) => {
                    const count = prescriptions.filter((p) => p.category === cat).length;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategoryFilter(cat)}
                        className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          categoryFilter === cat
                            ? 'bg-[#0c2653] text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                        }`}
                      >
                        {cat} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Prescriptions List */}
              <div className="mt-4 border-t border-slate-200/80 divide-y divide-slate-200/80">
                {isLoading ? (
                  <div className="py-8 text-center text-sm text-slate-500">
                    Memuat daftar resep dari Firebase...
                  </div>
                ) : filteredRecords.length === 0 ? (
                  <div className="py-8 text-center space-y-2">
                    <p className="text-sm font-semibold text-[#0c2653]">
                      {prescriptions.length === 0
                        ? 'Belum ada data resep'
                        : 'Tidak ada resep yang cocok dengan filter'}
                    </p>
                    <p className="text-xs text-slate-500">
                      Tekan tombol Tambah Resep di atas untuk menambahkan data baru.
                    </p>
                  </div>
                ) : (
                  filteredRecords.map((record) => {
                    const meds = Object.values(record.medications || {});
                    const medSummary = meds.map((m) => m.name).join(', ');
                    const isConfirmingDelete = pendingDeleteId === record.id;
                    const isDeletingThis = deletingId === record.id;

                    return (
                      <div key={record.id} className="py-4 space-y-2.5">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div className="min-w-0 space-y-1">
                            <p className="text-sm sm:text-[15px] font-bold text-[#0c2653] leading-snug">
                              {record.category}
                            </p>
                            <p className="text-xs text-slate-600 tabular-nums">
                              <span className="font-mono font-semibold text-[#0b56c5]">
                                {record.id}
                              </span>
                              <span aria-hidden="true" className="mx-1.5">·</span>
                              <span>{record.formula}</span>
                              <span aria-hidden="true" className="mx-1.5">·</span>
                              <span>
                                BB: {record.patient.weight} {record.patient.weight_unit}
                              </span>
                              <span aria-hidden="true" className="mx-1.5">·</span>
                              <span>
                                {record.total_packages} {record.dose_unit}
                              </span>
                            </p>
                            {medSummary && (
                              <p className="text-xs text-slate-500 truncate">
                                Obat: <span className="text-slate-700 font-medium">{medSummary}</span>
                              </p>
                            )}
                          </div>

                          {/* Action Buttons */}
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => onPrintRecord(record)}
                              title="Cetak resep ini di printer atas"
                              className="min-h-[40px] px-3 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#0b56c5] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                            >
                              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Cetak</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleOpenEdit(record)}
                              title={`Edit ${record.id}`}
                              className="min-h-[40px] px-3 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-[#0c2653] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Edit</span>
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                setPendingDeleteId(isConfirmingDelete ? null : record.id)
                              }
                              title={`Hapus ${record.id}`}
                              className="min-h-[40px] px-3 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Hapus</span>
                            </button>
                          </div>
                        </div>

                        {/* Inline Delete Confirmation */}
                        {isConfirmingDelete && (
                          <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                            <p className="text-xs font-semibold text-red-800">
                              Hapus permanen {record.id} ({record.category}, BB{' '}
                              {record.patient.weight} kg)?
                            </p>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setPendingDeleteId(null)}
                                disabled={isDeletingThis}
                                className="min-h-[36px] px-3 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-semibold cursor-pointer"
                              >
                                Batal
                              </button>
                              <button
                                type="button"
                                onClick={() => handleConfirmDelete(record)}
                                disabled={isDeletingThis}
                                className="min-h-[36px] px-3 rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
                              >
                                {isDeletingThis ? 'Menghapus...' : 'Ya, Hapus'}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Create / Edit Modal */}
      <PrescriptionFormModal
        isOpen={isModalOpen}
        editingRecord={editingRecord}
        suggestedId={suggestedId}
        availableCategories={categories}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
      />
    </section>
  );
}
