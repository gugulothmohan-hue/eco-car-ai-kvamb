import { useState } from 'react';
import {
  BellRing,
  Check,
  Pill,
  Plus,
  RotateCcw,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import type { MedicationItem, MedicationPeriod } from '../types';
import { formatTime12h } from '../utils/speech';

interface MedicationTrackerProps {
  medications: MedicationItem[];
  activeReminder: MedicationItem | null;
  largeText: boolean;
  onToggleTaken: (id: string) => void;
  onAddMedication: (item: Omit<MedicationItem, 'id' | 'takenToday' | 'isCustom'>) => void;
  onDeleteMedication: (id: string) => void;
  onResetToday: () => void;
  onTestReminder: (item?: MedicationItem) => void;
  onDismissReminder: () => void;
}

const PERIOD_FILTERS: Array<{ id: 'all' | MedicationPeriod; label: string }> = [
  { id: 'all', label: 'All Today' },
  { id: 'morning', label: 'Morning' },
  { id: 'afternoon', label: 'Afternoon' },
  { id: 'evening', label: 'Evening' },
  { id: 'bedtime', label: 'Bedtime' },
];

export function MedicationTracker({
  medications,
  activeReminder,
  largeText,
  onToggleTaken,
  onAddMedication,
  onDeleteMedication,
  onResetToday,
  onTestReminder,
  onDismissReminder,
}: MedicationTrackerProps) {
  const [filter, setFilter] = useState<'all' | MedicationPeriod>('all');
  const [showAddForm, setShowAddForm] = useState(false);

  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [time, setTime] = useState('20:00');
  const [period, setPeriod] = useState<MedicationPeriod>('evening');
  const [notes, setNotes] = useState('');
  const [voiceReminder, setVoiceReminder] = useState(true);

  const sorted = [...medications].sort((a, b) => a.time.localeCompare(b.time));
  const filtered =
    filter === 'all' ? sorted : sorted.filter((m) => m.period === filter);

  const takenCount = medications.filter((m) => m.takenToday).length;
  const nextPending = sorted.find((m) => !m.takenToday);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddMedication({
      name: name.trim(),
      dosage: dosage.trim() || '1 tablet',
      time,
      period,
      notes: notes.trim() || 'Take with a full glass of water',
      voiceReminder,
    });
    setName('');
    setDosage('');
    setNotes('');
    setShowAddForm(false);
  };

  return (
    <section
      id="medications"
      aria-labelledby="medications-heading"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-teal-800 dark:text-teal-300 mb-1">
            <Pill className="w-4 h-4" aria-hidden="true" />
            <span>Daily Care Schedule</span>
          </div>
          <h2
            id="medications-heading"
            className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white"
          >
            Pill Reminder &amp; Medication Tracker
          </h2>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 mt-1 font-mono-tabular">
            {takenCount} of {medications.length} taken today
            {nextPending ? ` · Next due: ${nextPending.name} at ${formatTime12h(nextPending.time)}` : ' · All medications taken today'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onTestReminder(nextPending ?? sorted[0])}
            className="min-h-[50px] px-4 py-2.5 rounded-xl border border-amber-400 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/60 dark:border-amber-700 dark:hover:bg-amber-900/60 text-amber-950 dark:text-amber-100 font-bold text-base inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <BellRing className="w-5 h-5" aria-hidden="true" />
            Test Voice Reminder
          </button>

          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="min-h-[50px] px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white font-bold text-base inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            {showAddForm ? (
              <>
                <X className="w-5 h-5" aria-hidden="true" />
                Close Form
              </>
            ) : (
              <>
                <Plus className="w-5 h-5" aria-hidden="true" />
                Add Custom Reminder
              </>
            )}
          </button>
        </div>
      </div>

      {/* Live Spoken Pill Reminder Alert Banner */}
      {activeReminder && (
        <div
          role="alert"
          className="mt-6 p-5 rounded-2xl bg-amber-100 dark:bg-amber-950/80 border-2 border-amber-500 flex flex-wrap items-center justify-between gap-4"
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0">
              <BellRing className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-bold text-amber-900 dark:text-amber-200">
                PILL REMINDER DUE NOW · {formatTime12h(activeReminder.time)}
              </p>
              <p className="text-xl sm:text-2xl font-bold text-slate-950 dark:text-white mt-0.5">
                {activeReminder.name} — {activeReminder.dosage}
              </p>
              <p className="text-base text-slate-800 dark:text-slate-200 mt-0.5">
                {activeReminder.notes}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (!activeReminder.takenToday) {
                  onToggleTaken(activeReminder.id);
                }
                onDismissReminder();
              }}
              className="min-h-[52px] px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-base inline-flex items-center gap-2 cursor-pointer"
            >
              <Check className="w-5 h-5" aria-hidden="true" />
              Mark Taken Now
            </button>
            <button
              type="button"
              onClick={onDismissReminder}
              className="min-h-[52px] px-4 py-2.5 rounded-xl border border-amber-700/40 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-bold text-base cursor-pointer"
            >
              Snooze
            </button>
          </div>
        </div>
      )}

      {/* Custom Reminder Creator Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreate}
          className="mt-6 p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-300 dark:border-slate-700 space-y-4"
        >
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">
            Create Custom Medication or Care Reminder
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label
                htmlFor="med-name"
                className="block text-base font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
              >
                Medication or Task Name
              </label>
              <input
                id="med-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Evening Calcium"
                className="w-full min-h-[50px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-lg"
              />
            </div>

            <div>
              <label
                htmlFor="med-dosage"
                className="block text-base font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
              >
                Dosage / Amount
              </label>
              <input
                id="med-dosage"
                type="text"
                value={dosage}
                onChange={(e) => setDosage(e.target.value)}
                placeholder="e.g. 1 tablet"
                className="w-full min-h-[50px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-lg"
              />
            </div>

            <div>
              <label
                htmlFor="med-time"
                className="block text-base font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
              >
                Reminder Time
              </label>
              <input
                id="med-time"
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full min-h-[50px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-lg font-mono-tabular"
              />
            </div>

            <div>
              <label
                htmlFor="med-period"
                className="block text-base font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
              >
                Time of Day
              </label>
              <select
                id="med-period"
                value={period}
                onChange={(e) => setPeriod(e.target.value as MedicationPeriod)}
                className="w-full min-h-[50px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-lg"
              >
                <option value="morning">Morning</option>
                <option value="afternoon">Afternoon</option>
                <option value="evening">Evening</option>
                <option value="bedtime">Bedtime</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div>
              <label
                htmlFor="med-notes"
                className="block text-base font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
              >
                Helpful Care Note
              </label>
              <input
                id="med-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Take after dinner with warm water"
                className="w-full min-h-[50px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-lg"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-6">
              <label className="inline-flex items-center gap-3 text-base font-semibold text-slate-900 dark:text-white cursor-pointer">
                <input
                  type="checkbox"
                  checked={voiceReminder}
                  onChange={(e) => setVoiceReminder(e.target.checked)}
                  className="w-6 h-6 accent-teal-700 rounded cursor-pointer"
                />
                Eco-Car speaks this reminder aloud
              </label>

              <button
                type="submit"
                className="min-h-[52px] px-6 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-base cursor-pointer"
              >
                Save Reminder
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Period Filter Tabs & Reset */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-6 pb-4">
        <div
          className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 dark:bg-slate-800 rounded-xl"
          role="tablist"
          aria-label="Filter medications by time of day"
        >
          {PERIOD_FILTERS.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`min-h-[44px] px-4 py-2 rounded-lg font-bold text-base transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onResetToday}
          className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold text-base inline-flex items-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Reset Daily Checkmarks
        </button>
      </div>

      {/* Systematic Medication Schedule List */}
      {filtered.length === 0 ? (
        <div className="py-12 text-center border-t border-slate-200 dark:border-slate-800">
          <p className="text-xl font-semibold text-slate-700 dark:text-slate-300">
            No reminders scheduled for this time of day.
          </p>
          <button
            type="button"
            onClick={() => setShowAddForm(true)}
            className="mt-4 min-h-[48px] px-5 py-2.5 rounded-xl bg-teal-700 text-white font-bold text-base cursor-pointer"
          >
            Add a Custom Reminder
          </button>
        </div>
      ) : (
        <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-slate-200 dark:border-slate-800">
          {filtered.map((item) => (
            <div
              key={item.id}
              className={`py-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors ${
                item.takenToday ? 'opacity-80' : ''
              }`}
            >
              <div className="flex items-start sm:items-center gap-4">
                <div className="min-w-[104px] py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-center shrink-0">
                  <p className="font-mono-tabular text-lg font-bold text-slate-900 dark:text-white">
                    {formatTime12h(item.time)}
                  </p>
                  <p className="text-xs font-semibold capitalize text-slate-600 dark:text-slate-400">
                    {item.period}
                  </p>
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3
                      className={`${
                        largeText ? 'text-2xl' : 'text-xl'
                      } font-bold text-slate-900 dark:text-white ${
                        item.takenToday ? 'line-through decoration-2' : ''
                      }`}
                    >
                      {item.name}
                    </h3>
                    <span className="text-base font-semibold text-teal-800 dark:text-teal-300">
                      · {item.dosage}
                    </span>
                  </div>

                  <p className="text-base text-slate-600 dark:text-slate-300 mt-1">
                    {item.notes}
                    {item.voiceReminder && (
                      <span className="inline-flex items-center gap-1 ml-3 text-sm font-medium text-slate-500 dark:text-slate-400">
                        <Volume2 className="w-4 h-4" aria-hidden="true" />
                        Voice Alert
                      </span>
                    )}
                  </p>

                  {item.takenToday && item.takenAt && (
                    <p className="text-sm font-semibold text-teal-800 dark:text-teal-300 mt-1">
                      Confirmed taken at {item.takenAt}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleTaken(item.id)}
                  className={`min-h-[52px] min-w-[168px] px-5 py-2.5 rounded-xl font-bold text-base inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    item.takenToday
                      ? 'bg-teal-100 text-teal-950 border-2 border-teal-600 dark:bg-teal-950/70 dark:text-teal-200 dark:border-teal-500'
                      : 'bg-slate-900 hover:bg-slate-800 text-white dark:bg-teal-600 dark:hover:bg-teal-500'
                  }`}
                >
                  <Check className="w-5 h-5" aria-hidden="true" />
                  {item.takenToday ? 'Taken (Undo)' : 'Mark Taken'}
                </button>

                {item.isCustom && (
                  <button
                    type="button"
                    aria-label={`Delete ${item.name}`}
                    onClick={() => onDeleteMedication(item.id)}
                    className="min-h-[52px] min-w-[52px] rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950/50 dark:hover:text-red-300 flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-5 h-5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
