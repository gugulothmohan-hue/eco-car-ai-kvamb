import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CarFront,
  Eye,
  Mic,
  MicOff,
  Moon,
  ShieldAlert,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CompanionChat } from './components/CompanionChat';
import { PhoneRemoteControls } from './components/PhoneRemoteControls';
import { NightLightPath } from './components/NightLightPath';
import { MedicationTracker } from './components/MedicationTracker';
import { EmergencySosSection } from './components/EmergencySosSection';
import { formatTime12h, playGentleChime, speakText, stopSpeaking } from './utils/speech';
import type {
  CaregiverContact,
  ChatMessage,
  CompanionAction,
  FanSpeed,
  MedicalProfile,
  MedicationItem,
  NightColorTone,
  NightDestination,
  NightDirectionMode,
  NightLightPathState,
  NightWallTrack,
  SmartAppliancesState,
} from './types';

const STORAGE_KEY = 'eco_car_ai_state_v1';

const DEFAULT_APPLIANCES: SmartAppliancesState = {
  ceilingFan: { power: true, speed: 'medium' },
  bedroomLight: { power: true, brightness: 70 },
  bedsideLamp: { power: false },
  hallwayLight: { power: false },
  airConditioner: { power: true, targetTemp: 72 },
  livingRoomTv: { power: false },
  frontDoorLock: { locked: true },
  smartKettle: { power: false },
};

const DEFAULT_NIGHT_PATH: NightLightPathState = {
  enabled: true,
  destination: 'bathroom',
  directionMode: 'forward',
  wallTrack: 'left_wall',
  brightness: 60,
  colorTone: 'warm_amber',
  autoMotionTrigger: true,
};

const DEFAULT_MEDICATIONS: MedicationItem[] = [
  {
    id: 'med-1',
    name: 'Lisinopril (Blood Pressure)',
    dosage: '10 mg · 1 tablet',
    time: '08:00',
    period: 'morning',
    notes: 'Take with a full glass of water after breakfast',
    takenToday: true,
    takenAt: '8:05 AM',
    voiceReminder: true,
  },
  {
    id: 'med-2',
    name: 'Vitamin D3 + Calcium',
    dosage: '1 softgel',
    time: '13:00',
    period: 'afternoon',
    notes: 'Take with lunch for better absorption',
    takenToday: false,
    voiceReminder: true,
  },
  {
    id: 'med-3',
    name: 'Metformin',
    dosage: '500 mg · 1 tablet',
    time: '19:00',
    period: 'evening',
    notes: 'Take with evening meal',
    takenToday: false,
    voiceReminder: true,
  },
  {
    id: 'med-4',
    name: 'Low-Dose Aspirin',
    dosage: '81 mg · 1 tablet',
    time: '21:30',
    period: 'bedtime',
    notes: 'Take before turning on your night light path',
    takenToday: false,
    voiceReminder: true,
  },
];

const DEFAULT_CONTACTS: CaregiverContact[] = [
  {
    id: 'cg-1',
    name: 'Sarah Miller',
    relation: 'Daughter',
    phone: '+1 (555) 234-8910',
    isPrimary: true,
  },
  {
    id: 'cg-2',
    name: 'Dr. David Chen',
    relation: 'Family Physician',
    phone: '+1 (555) 419-2200',
    isPrimary: false,
  },
];

const DEFAULT_PROFILE: MedicalProfile = {
  residentName: 'Eleanor Miller',
  bloodType: 'O Positive (O+)',
  allergies: 'Penicillin · Mild Peanut Sensitivity',
  homeAddress: '418 Maplewood Terrace, Apt 2B',
  doctorName: 'Dr. David Chen (Oakridge Clinic)',
};

function nowTimeLabel(): string {
  return new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export default function App() {
  const [appliances, setAppliances] = useState<SmartAppliancesState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.appliances) return parsed.appliances;
      }
    } catch {
      // ignore
    }
    return DEFAULT_APPLIANCES;
  });

  const [nightPath, setNightPath] = useState<NightLightPathState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.nightPath) return parsed.nightPath;
      }
    } catch {
      // ignore
    }
    return DEFAULT_NIGHT_PATH;
  });

  const [medications, setMedications] = useState<MedicationItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.medications)) return parsed.medications;
      }
    } catch {
      // ignore
    }
    return DEFAULT_MEDICATIONS;
  });

  const [contacts, setContacts] = useState<CaregiverContact[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.contacts) && parsed.contacts.length > 0) {
          return parsed.contacts;
        }
      }
    } catch {
      // ignore
    }
    return DEFAULT_CONTACTS;
  });

  const [profile, setProfile] = useState<MedicalProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.profile) return parsed.profile;
      }
    } catch {
      // ignore
    }
    return DEFAULT_PROFILE;
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('eco_car_dark') === 'true';
    } catch {
      return false;
    }
  });

  const [largeText, setLargeText] = useState<boolean>(() => {
    try {
      return localStorage.getItem('eco_car_large_text') !== 'false';
    } catch {
      return true;
    }
  });

  const [voiceReplyEnabled, setVoiceReplyEnabled] = useState<boolean>(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [chatLoading, setChatLoading] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [imageFailed, setImageFailed] = useState(false);
  const [clockText, setClockText] = useState(() =>
    new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  );

  const [activeReminder, setActiveReminder] = useState<MedicationItem | null>(null);
  const [sosModalOpen, setSosModalOpen] = useState(false);
  const [sosSentAt, setSosSentAt] = useState<string | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      sender: 'eco_car',
      text: 'Hello! I am ECO-CAR AI, your smart-home and care companion. Ask me to turn off your fan or lights, change your night-light walking direction, or check your daily pills.',
      timestamp: nowTimeLabel(),
    },
  ]);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const triggeredMinuteRef = useRef<string>('');

  const speechSupported =
    typeof window !== 'undefined' &&
    Boolean(
      (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown })
        .SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition
    );

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem('eco_car_dark', String(darkMode));
    } catch {
      // ignore
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem('eco_car_large_text', String(largeText));
    } catch {
      // ignore
    }
  }, [largeText]);

  // Persist home care state
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ appliances, nightPath, medications, contacts, profile })
      );
    } catch {
      // ignore
    }
  }, [appliances, nightPath, medications, contacts, profile]);

  // Live clock + due medication checker
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setClockText(now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }));
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;

      if (triggeredMinuteRef.current !== hhmm) {
        const due = medications.find((m) => !m.takenToday && m.time === hhmm);
        if (due) {
          triggeredMinuteRef.current = hhmm;
          setActiveReminder(due);
          playGentleChime('reminder');
          if (due.voiceReminder && voiceReplyEnabled) {
            speakText(
              `Medication reminder. It is ${formatTime12h(due.time)}. Please take your ${due.name}, ${due.dosage}. ${due.notes}.`,
              {
                onStart: () => setIsSpeaking(true),
                onEnd: () => setIsSpeaking(false),
              }
            );
          }
        }
      }
    };

    const interval = window.setInterval(tick, 15000);
    return () => window.clearInterval(interval);
  }, [medications, voiceReplyEnabled]);

  const showToast = useCallback((msg: string) => {
    setStatusNotice(msg);
  }, []);

  useEffect(() => {
    if (!statusNotice) return;
    const t = window.setTimeout(() => setStatusNotice(null), 4500);
    return () => window.clearTimeout(t);
  }, [statusNotice]);

  const speakIfEnabled = useCallback(
    (text: string) => {
      if (!voiceReplyEnabled) return;
      speakText(text, {
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
      });
    },
    [voiceReplyEnabled]
  );

  const handleGoodnightMode = useCallback(() => {
    setAppliances((prev) => ({
      ...prev,
      ceilingFan: { power: false, speed: 'off' },
      bedroomLight: { ...prev.bedroomLight, power: false },
      bedsideLamp: { power: false },
      hallwayLight: { power: false },
      livingRoomTv: { power: false },
      frontDoorLock: { locked: true },
    }));
    setNightPath((prev) => ({
      ...prev,
      enabled: true,
      destination: 'bathroom',
      directionMode: 'forward',
    }));
    playGentleChime('confirm');
    const announcement =
      'Goodnight Mode is on. Ceiling fan, lights, and TV are off, front door is locked, and your warm night-light path is guiding to the bathroom.';
    showToast(announcement);
    speakIfEnabled(announcement);
  }, [showToast, speakIfEnabled]);

  const applyCompanionActions = useCallback(
    (actions: CompanionAction[]) => {
      for (const act of actions) {
        const p = act.payload;
        if (act.type === 'appliance') {
          const target = String(p.target ?? '');
          if (target === 'goodnight_mode') {
            setAppliances((prev) => ({
              ...prev,
              ceilingFan: { power: false, speed: 'off' },
              bedroomLight: { ...prev.bedroomLight, power: false },
              bedsideLamp: { power: false },
              hallwayLight: { power: false },
              livingRoomTv: { power: false },
              frontDoorLock: { locked: true },
            }));
            setNightPath((prev) => ({ ...prev, enabled: true }));
          } else if (target === 'all_lights_off') {
            setAppliances((prev) => ({
              ...prev,
              bedroomLight: { ...prev.bedroomLight, power: false },
              bedsideLamp: { power: false },
              hallwayLight: { power: false },
            }));
          } else if (target === 'ceiling_fan') {
            const speed = (p.fanSpeed as FanSpeed) || (p.power === false ? 'off' : 'medium');
            setAppliances((prev) => ({
              ...prev,
              ceilingFan: { power: speed !== 'off' && p.power !== false, speed },
            }));
          } else if (target === 'bedroom_light') {
            setAppliances((prev) => ({
              ...prev,
              bedroomLight: {
                power: typeof p.power === 'boolean' ? p.power : true,
                brightness:
                  typeof p.brightness === 'number' ? p.brightness : prev.bedroomLight.brightness,
              },
            }));
          } else if (target === 'bedside_lamp') {
            setAppliances((prev) => ({
              ...prev,
              bedsideLamp: { power: typeof p.power === 'boolean' ? p.power : !prev.bedsideLamp.power },
            }));
          } else if (target === 'hallway_light') {
            setAppliances((prev) => ({
              ...prev,
              hallwayLight: {
                power: typeof p.power === 'boolean' ? p.power : !prev.hallwayLight.power,
              },
            }));
          } else if (target === 'air_conditioner') {
            setAppliances((prev) => ({
              ...prev,
              airConditioner: {
                power: typeof p.power === 'boolean' ? p.power : true,
                targetTemp:
                  typeof p.targetTemp === 'number'
                    ? Math.min(80, Math.max(66, p.targetTemp))
                    : prev.airConditioner.targetTemp,
              },
            }));
          } else if (target === 'living_room_tv') {
            setAppliances((prev) => ({
              ...prev,
              livingRoomTv: {
                power: typeof p.power === 'boolean' ? p.power : !prev.livingRoomTv.power,
              },
            }));
          } else if (target === 'front_door_lock') {
            setAppliances((prev) => ({
              ...prev,
              frontDoorLock: { locked: typeof p.power === 'boolean' ? p.power : true },
            }));
          } else if (target === 'smart_kettle') {
            setAppliances((prev) => ({
              ...prev,
              smartKettle: {
                power: typeof p.power === 'boolean' ? p.power : !prev.smartKettle.power,
              },
            }));
          }
        } else if (act.type === 'night_path') {
          setNightPath((prev) => ({
            ...prev,
            enabled: typeof p.enabled === 'boolean' ? p.enabled : true,
            destination: (p.destination as NightDestination) || prev.destination,
            directionMode: (p.directionMode as NightDirectionMode) || prev.directionMode,
            wallTrack: (p.wallTrack as NightWallTrack) || prev.wallTrack,
            brightness: typeof p.brightness === 'number' ? p.brightness : prev.brightness,
            colorTone: (p.colorTone as NightColorTone) || prev.colorTone,
          }));
        } else if (act.type === 'medication') {
          const actionKind = String(p.action ?? '');
          const medName = String(p.medicationName ?? '').toLowerCase();
          if (actionKind === 'mark_taken' || actionKind === 'mark_untaken') {
            const taken = actionKind === 'mark_taken';
            setMedications((prev) =>
              prev.map((m) =>
                m.name.toLowerCase().includes(medName) || medName.includes(m.name.toLowerCase())
                  ? { ...m, takenToday: taken, takenAt: taken ? nowTimeLabel() : undefined }
                  : m
              )
            );
          } else if (actionKind === 'add_reminder') {
            const timeStr = String(p.time || '20:00');
            const hour = Number(timeStr.split(':')[0] || 20);
            const period =
              hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : hour < 21 ? 'evening' : 'bedtime';
            setMedications((prev) => [
              ...prev,
              {
                id: `med-${Date.now()}`,
                name: String(p.medicationName || 'Custom Reminder'),
                dosage: String(p.dosage || '1 tablet'),
                time: timeStr,
                period,
                notes: String(p.notes || 'Added via Eco-Car AI voice companion'),
                takenToday: false,
                voiceReminder: true,
                isCustom: true,
              },
            ]);
          }
        } else if (act.type === 'emergency') {
          setSosModalOpen(true);
          playGentleChime('sos');
        }
      }
      if (actions.length > 0) {
        playGentleChime('confirm');
      }
    },
    []
  );

  const sendCompanionMessage = useCallback(
    async (text: string) => {
      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        sender: 'user',
        text,
        timestamp: nowTimeLabel(),
      };
      setMessages((prev) => [...prev, userMsg]);
      setChatLoading(true);

      try {
        const res = await fetch('/api/companion/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: text,
            history: messages.slice(-6).map((m) => ({ sender: m.sender, text: m.text })),
            homeState: {
              appliances,
              nightLightPath: nightPath,
              medications: medications.map((m) => ({
                id: m.id,
                name: m.name,
                dosage: m.dosage,
                time: m.time,
                period: m.period,
                takenToday: m.takenToday,
              })),
              residentName: profile.residentName,
            },
          }),
        });

        const data = (await res.json()) as {
          reply?: string;
          actions?: CompanionAction[];
          error?: string;
        };

        if (!res.ok) {
          throw new Error(data.error || 'Could not reach Eco-Car AI.');
        }

        const replyText =
          data.reply || 'I am right here with you. How can I help around the home?';
        const actions = Array.isArray(data.actions) ? data.actions : [];

        if (actions.length > 0) {
          applyCompanionActions(actions);
        }

        const aiMsg: ChatMessage = {
          id: `a-${Date.now()}`,
          sender: 'eco_car',
          text: replyText,
          timestamp: nowTimeLabel(),
          actions,
        };
        setMessages((prev) => [...prev, aiMsg]);
        speakIfEnabled(replyText);
      } catch (err) {
        const errMessage =
          err instanceof Error ? err.message : 'Unable to connect to Eco-Car AI.';
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            sender: 'eco_car',
            text: errMessage,
            timestamp: nowTimeLabel(),
            isError: true,
          },
        ]);
      } finally {
        setChatLoading(false);
      }
    },
    [
      appliances,
      applyCompanionActions,
      medications,
      messages,
      nightPath,
      profile.residentName,
      speakIfEnabled,
    ]
  );

  const toggleVoiceListening = () => {
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const SpeechRec =
      (
        window as unknown as {
          SpeechRecognition?: new () => SpeechRecognitionInstance;
          webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
        }
      ).SpeechRecognition ||
      (
        window as unknown as {
          webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
        }
      ).webkitSpeechRecognition;

    if (!SpeechRec) {
      showToast('Voice microphone is not supported in this browser. Please type or tap quick buttons.');
      return;
    }

    try {
      stopSpeaking();
      const rec = new SpeechRec();
      rec.lang = 'en-US';
      rec.interimResults = false;
      rec.maxAlternatives = 1;

      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim();
        setIsListening(false);
        if (transcript) {
          sendCompanionMessage(transcript);
        }
      };

      rec.onerror = () => {
        setIsListening(false);
        showToast('Microphone could not hear clearly. Please tap to speak again.');
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
      setIsListening(true);
      rec.start();
    } catch {
      setIsListening(false);
    }
  };

  const handleToggleMedication = (id: string) => {
    setMedications((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m;
        const nextTaken = !m.takenToday;
        if (nextTaken) {
          playGentleChime('confirm');
          showToast(`Marked ${m.name} as taken.`);
        }
        return {
          ...m,
          takenToday: nextTaken,
          takenAt: nextTaken ? nowTimeLabel() : undefined,
        };
      })
    );
  };

  const handleTestReminder = (item?: MedicationItem) => {
    const target = item ?? medications[0];
    if (!target) return;
    setActiveReminder(target);
    playGentleChime('reminder');
    const announcement = `Hello ${profile.residentName.split(' ')[0]}. It is time for your ${target.name}, ${target.dosage}. ${target.notes}.`;
    speakIfEnabled(announcement);
  };

  const handleSpeakWalkGuide = () => {
    const destName = nightPath.destination.replace('_', ' ');
    const sideName = nightPath.wallTrack.replace('_', ' ');
    const dirPhrase =
      nightPath.directionMode === 'forward'
        ? `guiding you forward from your bed to the ${destName}`
        : `guiding you safely back from the ${destName} to your bed`;
    const msg = nightPath.enabled
      ? `Your night light path is on at ${nightPath.brightness} percent brightness, ${dirPhrase} along the ${sideName}. Walk slowly and steadily.`
      : 'Your night light path is currently off. Tap Night Path On whenever you are ready to walk.';
    showToast(msg);
    speakText(msg, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });
  };

  const handleConfirmSosNow = useCallback(() => {
    const timeStr = nowTimeLabel();
    setSosSentAt(timeStr);
    setAppliances((prev) => ({
      ...prev,
      hallwayLight: { power: true },
      bedroomLight: { power: true, brightness: 100 },
    }));
    setNightPath((prev) => ({ ...prev, enabled: true, brightness: 100 }));
    playGentleChime('sos');
    speakText(
      `Emergency alert sent to ${contacts[0]?.name ?? 'your caregiver'}. Your hallway lights are now on. Please stay calm and seated.`,
      {
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
      }
    );
  }, [contacts]);

  // Summary strip calculations
  const nextDueMed = [...medications]
    .sort((a, b) => a.time.localeCompare(b.time))
    .find((m) => !m.takenToday);
  const lightsOnCount = [
    appliances.bedroomLight.power,
    appliances.bedsideLamp.power,
    appliances.hallwayLight.power,
  ].filter(Boolean).length;

  const destLabelMap: Record<NightDestination, string> = {
    bathroom: 'Bed → Bathroom',
    kitchen: 'Bed → Kitchen',
    living_room: 'Bed → Living Room',
    front_hall: 'Bed → Front Hall',
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-18 py-3 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            ECO-CAR AI
          </a>

          <nav
            aria-label="Primary sections"
            className="hidden lg:flex items-center gap-7 text-base font-semibold text-slate-600 dark:text-slate-300"
          >
            <a
              href="#companion"
              className="hover:text-teal-700 dark:hover:text-teal-300 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Companion
            </a>
            <a
              href="#controls"
              className="hover:text-teal-700 dark:hover:text-teal-300 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Phone Remote
            </a>
            <a
              href="#night-path"
              className="hover:text-teal-700 dark:hover:text-teal-300 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Night Path
            </a>
            <a
              href="#medications"
              className="hover:text-teal-700 dark:hover:text-teal-300 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Medications
            </a>
            <a
              href="#safety"
              className="hover:text-teal-700 dark:hover:text-teal-300 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Safety
            </a>
          </nav>

          <button
            type="button"
            onClick={() => {
              setSosSentAt(null);
              setSosModalOpen(true);
              playGentleChime('sos');
            }}
            className="min-h-[46px] px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-base inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ShieldAlert className="w-5 h-5" aria-hidden="true" />
            Emergency SOS
          </button>
        </div>
      </header>

      {/* Main Content Container */}
      <main id="top" className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-8">
        {/* Live Toast Feedback */}
        {statusNotice && (
          <div
            role="status"
            aria-live="polite"
            className="px-5 py-3.5 rounded-xl bg-teal-900 text-white dark:bg-teal-700 font-semibold text-base flex items-center justify-between gap-4"
          >
            <span>{statusNotice}</span>
            <button
              type="button"
              onClick={() => setStatusNotice(null)}
              className="text-sm underline cursor-pointer shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Hero Companion Overview + Accessibility Toolbar */}
        <section
          aria-labelledby="hero-title"
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left: Title, Subtitle, Voice CTA & Senior Controls */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-6">
              <div>
                <p className="text-base font-semibold text-teal-800 dark:text-teal-300 font-mono-tabular">
                  {clockText} · Good Care Day, {profile.residentName.split(' ')[0]}
                </p>
                <h1
                  id="hero-title"
                  className="mt-2 text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white text-balance"
                >
                  ECO-CAR AI
                </h1>
                <p className="mt-2 text-xl sm:text-2xl font-medium text-slate-700 dark:text-slate-200 max-w-2xl">
                  Your Talking Smart-Home &amp; Elderly Care Companion
                </p>
                <p className="mt-3 text-lg text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
                  Speak naturally to turn off fans and lights, set pill reminders, or illuminate your nighttime walking path in any direction.
                </p>
              </div>

              {/* Primary Voice Action + Senior Accessibility Toggles */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={toggleVoiceListening}
                    disabled={!speechSupported || chatLoading}
                    className={`min-h-[60px] px-7 py-3.5 rounded-xl font-bold text-lg inline-flex items-center gap-3 transition-colors cursor-pointer whitespace-nowrap ${
                      isListening
                        ? 'bg-red-600 hover:bg-red-700 text-white'
                        : 'bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white'
                    } disabled:opacity-50`}
                  >
                    {isListening ? (
                      <>
                        <MicOff className="w-6 h-6" aria-hidden="true" />
                        Listening... Tap to Stop
                      </>
                    ) : (
                      <>
                        <Mic className="w-6 h-6" aria-hidden="true" />
                        {speechSupported ? 'Talk to Eco-Car Now' : 'Use Chat Below to Talk'}
                      </>
                    )}
                  </button>

                  <a
                    href="#controls"
                    className="min-h-[60px] px-6 py-3.5 rounded-xl border-2 border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-bold text-lg inline-flex items-center justify-center transition-colors whitespace-nowrap"
                  >
                    Phone Room Controls
                  </a>
                </div>

                {/* Clear Accessibility Controls (Text Size, Voice Reply, Night Comfort Mode) */}
                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      const next = !voiceReplyEnabled;
                      setVoiceReplyEnabled(next);
                      if (!next) stopSpeaking();
                    }}
                    className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-semibold text-base inline-flex items-center gap-2 cursor-pointer"
                  >
                    {voiceReplyEnabled ? (
                      <Volume2 className="w-5 h-5 text-teal-700 dark:text-teal-300" aria-hidden="true" />
                    ) : (
                      <VolumeX className="w-5 h-5 text-slate-500" aria-hidden="true" />
                    )}
                    Voice Reply: {voiceReplyEnabled ? 'On' : 'Off'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setLargeText((v) => !v)}
                    className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-semibold text-base inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Eye className="w-5 h-5 text-teal-700 dark:text-teal-300" aria-hidden="true" />
                    Text Size: {largeText ? 'Extra Large' : 'Standard'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setDarkMode((v) => !v)}
                    className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-semibold text-base inline-flex items-center gap-2 cursor-pointer"
                  >
                    {darkMode ? (
                      <>
                        <Sun className="w-5 h-5 text-amber-400" aria-hidden="true" />
                        Daylight Mode
                      </>
                    ) : (
                      <>
                        <Moon className="w-5 h-5 text-slate-700" aria-hidden="true" />
                        Night Comfort Mode
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Right: ECO-CAR AI Companion Visual */}
            <div className="lg:col-span-5 flex">
              <div className="relative w-full min-h-[260px] lg:h-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800">
                {!imageFailed ? (
                  <img
                    src="/src/assets/images/eco_car_companion_1797406780375.jpg"
                    alt="ECO-CAR AI smart-home care companion robot with warm glowing eyes and floor nightlight"
                    referrerPolicy="no-referrer"
                    onError={() => setImageFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-teal-50 to-slate-100 dark:from-slate-800 dark:to-slate-900">
                    <CarFront className="w-16 h-16 text-teal-700 dark:text-teal-300 mb-3" />
                    <p className="text-xl font-bold text-slate-900 dark:text-white">
                      ECO-CAR AI Companion
                    </p>
                    <p className="text-base text-slate-600 dark:text-slate-300 mt-1">
                      Ready to assist around your home
                    </p>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent text-white">
                  <p className="text-sm font-medium text-slate-200">
                    Companion Status · Ready to Listen &amp; Guide
                  </p>
                  <p className="text-lg font-bold">
                    {isSpeaking
                      ? 'Speaking to you now...'
                      : isListening
                        ? 'Listening to your voice...'
                        : 'Home Watch & Nightlight Standby'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Systematic Care Summary Strip */}
          <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <a
              href="#medications"
              className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 hover:border-teal-600 transition-colors"
            >
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                Next Pill Reminder
              </p>
              <p className="text-lg font-bold text-slate-900 dark:text-white mt-1 truncate">
                {nextDueMed ? nextDueMed.name : 'All Taken Today'}
              </p>
              <p className="text-base font-mono-tabular text-teal-800 dark:text-teal-300 mt-0.5">
                {nextDueMed ? formatTime12h(nextDueMed.time) : 'Schedule complete'}
              </p>
            </a>

            <a
              href="#night-path"
              className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 hover:border-amber-500 transition-colors"
            >
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                Night Light Path
              </p>
              <p className="text-lg font-bold text-slate-900 dark:text-white mt-1">
                {nightPath.enabled ? destLabelMap[nightPath.destination] : 'Currently Off'}
              </p>
              <p className="text-base text-amber-700 dark:text-amber-300 font-semibold mt-0.5">
                {nightPath.enabled
                  ? `${nightPath.directionMode === 'forward' ? 'Forward' : 'Return to Bed'} · ${nightPath.wallTrack.replace('_', ' ')}`
                  : 'Tap to activate'}
              </p>
            </a>

            <a
              href="#controls"
              className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 hover:border-teal-600 transition-colors"
            >
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                Fan &amp; Room Lights
              </p>
              <p className="text-lg font-bold text-slate-900 dark:text-white mt-1">
                Fan: {appliances.ceilingFan.power ? appliances.ceilingFan.speed : 'Off'}
              </p>
              <p className="text-base font-mono-tabular text-slate-600 dark:text-slate-300 mt-0.5">
                {lightsOnCount} {lightsOnCount === 1 ? 'light' : 'lights'} on · Door{' '}
                {appliances.frontDoorLock.locked ? 'Locked' : 'Unlocked'}
              </p>
            </a>

            <a
              href="#safety"
              className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 hover:border-red-500 transition-colors"
            >
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                Primary Caregiver
              </p>
              <p className="text-lg font-bold text-slate-900 dark:text-white mt-1 truncate">
                {contacts[0]?.name ?? 'Add Caregiver'}
              </p>
              <p className="text-base font-mono-tabular text-slate-600 dark:text-slate-300 mt-0.5">
                {contacts[0]?.phone ?? 'Tap to configure'}
              </p>
            </a>
          </div>
        </section>

        {/* Systematic 2-Column Core Workspace: Talking Chat + Phone Remote */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7">
            <CompanionChat
              messages={messages}
              isLoading={chatLoading}
              voiceReplyEnabled={voiceReplyEnabled}
              isSpeaking={isSpeaking}
              isListening={isListening}
              speechSupported={speechSupported}
              largeText={largeText}
              onSendMessage={sendCompanionMessage}
              onToggleListen={toggleVoiceListening}
              onReplayMessage={(text) =>
                speakText(text, {
                  onStart: () => setIsSpeaking(true),
                  onEnd: () => setIsSpeaking(false),
                })
              }
              onStopSpeaking={() => {
                stopSpeaking();
                setIsSpeaking(false);
              }}
            />
          </div>

          <div className="lg:col-span-5">
            <PhoneRemoteControls
              appliances={appliances}
              largeText={largeText}
              onUpdateAppliances={setAppliances}
              onGoodnightMode={handleGoodnightMode}
              onAnnounceChange={(msg) => {
                playGentleChime('confirm');
                showToast(msg);
                speakIfEnabled(msg);
              }}
            />
          </div>
        </div>

        {/* Full-Width Interactive Night Light Path with Changeable Direction */}
        <NightLightPath
          pathState={nightPath}
          largeText={largeText}
          onChangePath={(patch) => {
            setNightPath((prev) => ({ ...prev, ...patch }));
            playGentleChime('confirm');
          }}
          onSpeakWalkGuide={handleSpeakWalkGuide}
        />

        {/* Full-Width Pill Reminder & Medication Tracker */}
        <MedicationTracker
          medications={medications}
          activeReminder={activeReminder}
          largeText={largeText}
          onToggleTaken={handleToggleMedication}
          onAddMedication={(newItem) => {
            setMedications((prev) => [
              ...prev,
              {
                ...newItem,
                id: `med-${Date.now()}`,
                takenToday: false,
                isCustom: true,
              },
            ]);
            playGentleChime('confirm');
            showToast(`Added custom reminder: ${newItem.name} at ${formatTime12h(newItem.time)}.`);
            speakIfEnabled(
              `Added reminder for ${newItem.name} at ${formatTime12h(newItem.time)}.`
            );
          }}
          onDeleteMedication={(id) =>
            setMedications((prev) => prev.filter((m) => m.id !== id))
          }
          onResetToday={() => {
            setMedications((prev) =>
              prev.map((m) => ({ ...m, takenToday: false, takenAt: undefined }))
            );
            showToast('All daily medication checkmarks reset for a new day.');
          }}
          onTestReminder={handleTestReminder}
          onDismissReminder={() => setActiveReminder(null)}
        />

        {/* Full-Width Emergency Contacts & Medical ID */}
        <EmergencySosSection
          contacts={contacts}
          profile={profile}
          sosModalOpen={sosModalOpen}
          sosSentAt={sosSentAt}
          onOpenSos={() => {
            setSosSentAt(null);
            setSosModalOpen(true);
            playGentleChime('sos');
          }}
          onCloseSos={() => setSosModalOpen(false)}
          onConfirmSosNow={handleConfirmSosNow}
          onResetSosAlert={() => setSosSentAt(null)}
          onAddContact={(c) =>
            setContacts((prev) => [...prev, { ...c, id: `cg-${Date.now()}` }])
          }
          onDeleteContact={(id) =>
            setContacts((prev) => prev.filter((c) => c.id !== id))
          }
          onUpdateProfile={setProfile}
        />
      </main>

      {/* Clean Minimal Footer */}
      <footer className="max-w-7xl mx-auto px-4 sm:px-8 py-8 border-t border-slate-200 dark:border-slate-800 text-base text-slate-600 dark:text-slate-400 flex flex-wrap items-center justify-between gap-4">
        <p>ECO-CAR AI · Your Talking Smart-Home &amp; Elderly Care Companion</p>
        <p>Designed for clear reading, gentle nighttime navigation, and everyday peace of mind</p>
      </footer>
    </div>
  );
}
