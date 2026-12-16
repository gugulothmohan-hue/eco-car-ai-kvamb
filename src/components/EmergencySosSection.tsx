import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  HeartPulse,
  PhoneCall,
  Plus,
  ShieldAlert,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import type { CaregiverContact, MedicalProfile } from '../types';

interface EmergencySosSectionProps {
  contacts: CaregiverContact[];
  profile: MedicalProfile;
  sosModalOpen: boolean;
  sosSentAt: string | null;
  onOpenSos: () => void;
  onCloseSos: () => void;
  onConfirmSosNow: () => void;
  onResetSosAlert: () => void;
  onAddContact: (contact: Omit<CaregiverContact, 'id'>) => void;
  onDeleteContact: (id: string) => void;
  onUpdateProfile: (profile: MedicalProfile) => void;
}

export function EmergencySosSection({
  contacts,
  profile,
  sosModalOpen,
  sosSentAt,
  onOpenSos,
  onCloseSos,
  onConfirmSosNow,
  onResetSosAlert,
  onAddContact,
  onDeleteContact,
  onUpdateProfile,
}: EmergencySosSectionProps) {
  const [countdown, setCountdown] = useState(5);
  const [editingProfile, setEditingProfile] = useState(false);
  const [addingContact, setAddingContact] = useState(false);

  const [newName, setNewName] = useState('');
  const [newRelation, setNewRelation] = useState('');
  const [newPhone, setNewPhone] = useState('');

  const [draftProfile, setDraftProfile] = useState<MedicalProfile>(profile);

  useEffect(() => {
    setDraftProfile(profile);
  }, [profile]);

  useEffect(() => {
    if (!sosModalOpen || sosSentAt) {
      setCountdown(5);
      return;
    }
    if (countdown <= 0) {
      onConfirmSosNow();
      return;
    }
    const timer = window.setTimeout(() => {
      setCountdown((c) => c - 1);
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [sosModalOpen, sosSentAt, countdown, onConfirmSosNow]);

  const handleSaveContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim()) return;
    onAddContact({
      name: newName.trim(),
      relation: newRelation.trim() || 'Family Caregiver',
      phone: newPhone.trim(),
      isPrimary: contacts.length === 0,
    });
    setNewName('');
    setNewRelation('');
    setNewPhone('');
    setAddingContact(false);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(draftProfile);
    setEditingProfile(false);
  };

  return (
    <>
      <section
        id="safety"
        aria-labelledby="safety-heading"
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-red-700 dark:text-red-400 mb-1">
              <HeartPulse className="w-4 h-4" aria-hidden="true" />
              <span>Safety &amp; Caregiver Network</span>
            </div>
            <h2
              id="safety-heading"
              className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white"
            >
              Emergency Alerts &amp; Medical ID
            </h2>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 mt-1">
              One-tap alert notifies your family caregivers and displays your medical details clearly
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenSos}
            className="min-h-[56px] px-7 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-lg inline-flex items-center gap-2.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <ShieldAlert className="w-6 h-6" aria-hidden="true" />
            Trigger Emergency SOS
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-6">
          {/* Caregiver Contacts */}
          <div>
            <div className="flex items-center justify-between gap-4 mb-4">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                Caregiver Contacts
              </h3>
              <button
                type="button"
                onClick={() => setAddingContact((v) => !v)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold text-base text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                {addingContact ? 'Cancel' : 'Add Contact'}
              </button>
            </div>

            {addingContact && (
              <form
                onSubmit={handleSaveContact}
                className="mb-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-300 dark:border-slate-700 space-y-3"
              >
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Caregiver full name"
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={newRelation}
                    onChange={(e) => setNewRelation(e.target.value)}
                    placeholder="Relationship (e.g. Daughter)"
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base"
                  />
                  <input
                    type="tel"
                    required
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="Phone number"
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base font-mono-tabular"
                  />
                </div>
                <button
                  type="submit"
                  className="min-h-[46px] px-5 rounded-xl bg-teal-700 text-white font-bold text-base cursor-pointer"
                >
                  Save Caregiver
                </button>
              </form>
            )}

            <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-slate-200 dark:border-slate-800">
              {contacts.map((c) => (
                <div
                  key={c.id}
                  className="py-4 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-lg font-bold text-slate-900 dark:text-white">
                      {c.name}{' '}
                      <span className="text-base font-medium text-slate-500 dark:text-slate-400">
                        · {c.relation}
                        {c.isPrimary ? ' · Primary' : ''}
                      </span>
                    </p>
                    <p className="font-mono-tabular text-base text-slate-700 dark:text-slate-300">
                      {c.phone}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={`tel:${c.phone.replace(/[^+\d]/g, '')}`}
                      className="min-h-[46px] px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-base inline-flex items-center gap-2 transition-colors"
                    >
                      <PhoneCall className="w-4 h-4" aria-hidden="true" />
                      Call
                    </a>
                    {contacts.length > 1 && (
                      <button
                        type="button"
                        aria-label={`Remove ${c.name}`}
                        onClick={() => onDeleteContact(c.id)}
                        className="min-h-[46px] min-w-[46px] rounded-xl border border-slate-300 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Emergency Medical ID Card */}
          <div>
            <div className="flex items-center justify-between gap-4 mb-4">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                Resident Medical ID
              </h3>
              <button
                type="button"
                onClick={() => setEditingProfile((v) => !v)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold text-base text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                {editingProfile ? 'Cancel' : 'Edit Details'}
              </button>
            </div>

            {editingProfile ? (
              <form
                onSubmit={handleSaveProfile}
                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-300 dark:border-slate-700 space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-semibold mb-1">Resident Name</label>
                    <input
                      type="text"
                      value={draftProfile.residentName}
                      onChange={(e) =>
                        setDraftProfile({ ...draftProfile, residentName: e.target.value })
                      }
                      className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1">Blood Type</label>
                    <input
                      type="text"
                      value={draftProfile.bloodType}
                      onChange={(e) =>
                        setDraftProfile({ ...draftProfile, bloodType: e.target.value })
                      }
                      className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Allergies / Conditions</label>
                  <input
                    type="text"
                    value={draftProfile.allergies}
                    onChange={(e) =>
                      setDraftProfile({ ...draftProfile, allergies: e.target.value })
                    }
                    className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Home Address</label>
                  <input
                    type="text"
                    value={draftProfile.homeAddress}
                    onChange={(e) =>
                      setDraftProfile({ ...draftProfile, homeAddress: e.target.value })
                    }
                    className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Primary Doctor</label>
                  <input
                    type="text"
                    value={draftProfile.doctorName}
                    onChange={(e) =>
                      setDraftProfile({ ...draftProfile, doctorName: e.target.value })
                    }
                    className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950"
                  />
                </div>
                <button
                  type="submit"
                  className="min-h-[46px] px-5 rounded-xl bg-teal-700 text-white font-bold text-base cursor-pointer"
                >
                  Save Medical ID
                </button>
              </form>
            ) : (
              <dl className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-slate-200 dark:border-slate-800">
                <div className="py-3.5 flex justify-between gap-4">
                  <dt className="text-base font-medium text-slate-600 dark:text-slate-400">
                    Resident
                  </dt>
                  <dd className="text-lg font-bold text-slate-900 dark:text-white text-right">
                    {profile.residentName}
                  </dd>
                </div>
                <div className="py-3.5 flex justify-between gap-4">
                  <dt className="text-base font-medium text-slate-600 dark:text-slate-400">
                    Blood Type
                  </dt>
                  <dd className="text-lg font-bold font-mono-tabular text-red-700 dark:text-red-400 text-right">
                    {profile.bloodType}
                  </dd>
                </div>
                <div className="py-3.5 flex justify-between gap-4">
                  <dt className="text-base font-medium text-slate-600 dark:text-slate-400">
                    Allergies
                  </dt>
                  <dd className="text-lg font-semibold text-slate-900 dark:text-white text-right">
                    {profile.allergies}
                  </dd>
                </div>
                <div className="py-3.5 flex justify-between gap-4">
                  <dt className="text-base font-medium text-slate-600 dark:text-slate-400">
                    Address
                  </dt>
                  <dd className="text-base font-semibold text-slate-900 dark:text-white text-right">
                    {profile.homeAddress}
                  </dd>
                </div>
                <div className="py-3.5 flex justify-between gap-4">
                  <dt className="text-base font-medium text-slate-600 dark:text-slate-400">
                    Primary Doctor
                  </dt>
                  <dd className="text-base font-semibold text-slate-900 dark:text-white text-right">
                    {profile.doctorName}
                  </dd>
                </div>
              </dl>
            )}
          </div>
        </div>
      </section>

      {/* High-Contrast Emergency SOS Alert Modal */}
      {sosModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="sos-modal-title"
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border-4 border-red-600 rounded-3xl p-6 sm:p-8 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-2xl bg-red-600 text-white flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-8 h-8" aria-hidden="true" />
                </div>
                <div>
                  <h2
                    id="sos-modal-title"
                    className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white"
                  >
                    {sosSentAt ? 'Emergency Alert Sent' : 'Sending Emergency SOS'}
                  </h2>
                  <p className="text-lg text-slate-600 dark:text-slate-300">
                    {sosSentAt
                      ? `Notified caregivers at ${sosSentAt}`
                      : `Auto-sending alert in ${countdown} seconds...`}
                  </p>
                </div>
              </div>

              <button
                type="button"
                aria-label="Close emergency dialog"
                onClick={() => {
                  onResetSosAlert();
                  onCloseSos();
                }}
                className="min-h-[48px] min-w-[48px] rounded-xl border border-slate-300 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <X className="w-6 h-6" aria-hidden="true" />
              </button>
            </div>

            {!sosSentAt ? (
              <div className="mt-6 space-y-5">
                <p className="text-xl text-slate-800 dark:text-slate-100 leading-relaxed">
                  ECO-CAR AI is preparing to alert your primary caregiver (
                  <strong>{contacts[0]?.name ?? 'Caregiver'}</strong>) with your home address and medical profile.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      onResetSosAlert();
                      onCloseSos();
                    }}
                    className="min-h-[64px] px-6 py-4 rounded-2xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xl inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <UserCheck className="w-6 h-6" aria-hidden="true" />
                    I Am Safe — Cancel
                  </button>

                  <button
                    type="button"
                    onClick={onConfirmSosNow}
                    className="min-h-[64px] px-6 py-4 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-xl inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ShieldAlert className="w-6 h-6" aria-hidden="true" />
                    Send Alert Now
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-6 space-y-5">
                <div className="p-5 rounded-2xl bg-red-50 dark:bg-red-950/60 border border-red-300 dark:border-red-800 space-y-2">
                  <p className="text-lg font-bold text-red-900 dark:text-red-100">
                    Caregiver Alert Dispatched · Hallway Lights &amp; Night Path Activated
                  </p>
                  <p className="text-base text-slate-800 dark:text-slate-200">
                    Address shared: <strong>{profile.homeAddress}</strong> · Blood Type:{' '}
                    <strong>{profile.bloodType}</strong> · Allergies:{' '}
                    <strong>{profile.allergies}</strong>
                  </p>
                </div>

                <div className="space-y-2.5">
                  {contacts.map((c) => (
                    <a
                      key={c.id}
                      href={`tel:${c.phone.replace(/[^+\d]/g, '')}`}
                      className="w-full min-h-[58px] px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 text-white font-bold text-lg flex items-center justify-between"
                    >
                      <span>
                        Call {c.name} ({c.relation})
                      </span>
                      <span className="font-mono-tabular inline-flex items-center gap-2">
                        <PhoneCall className="w-5 h-5" aria-hidden="true" />
                        {c.phone}
                      </span>
                    </a>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onResetSosAlert();
                    onCloseSos();
                  }}
                  className="w-full min-h-[56px] rounded-xl border-2 border-slate-300 dark:border-slate-700 font-bold text-lg text-slate-900 dark:text-white cursor-pointer"
                >
                  Close &amp; Mark All Clear
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
