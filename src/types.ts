export type FanSpeed = 'off' | 'low' | 'medium' | 'high';

export interface SmartAppliancesState {
  ceilingFan: {
    power: boolean;
    speed: FanSpeed;
  };
  bedroomLight: {
    power: boolean;
    brightness: number;
  };
  bedsideLamp: {
    power: boolean;
  };
  hallwayLight: {
    power: boolean;
  };
  airConditioner: {
    power: boolean;
    targetTemp: number;
  };
  livingRoomTv: {
    power: boolean;
  };
  frontDoorLock: {
    locked: boolean;
  };
  smartKettle: {
    power: boolean;
  };
}

export type NightDestination = 'bathroom' | 'kitchen' | 'living_room' | 'front_hall';
export type NightDirectionMode = 'forward' | 'return_to_bed';
export type NightWallTrack = 'left_wall' | 'center_corridor' | 'right_wall';
export type NightColorTone = 'warm_amber' | 'soft_emerald' | 'moon_white';

export interface NightLightPathState {
  enabled: boolean;
  destination: NightDestination;
  directionMode: NightDirectionMode;
  wallTrack: NightWallTrack;
  brightness: number;
  colorTone: NightColorTone;
  autoMotionTrigger: boolean;
}

export type MedicationPeriod = 'morning' | 'afternoon' | 'evening' | 'bedtime';

export interface MedicationItem {
  id: string;
  name: string;
  dosage: string;
  time: string; // HH:MM 24h
  period: MedicationPeriod;
  notes: string;
  takenToday: boolean;
  takenAt?: string;
  voiceReminder: boolean;
  isCustom?: boolean;
}

export interface CaregiverContact {
  id: string;
  name: string;
  relation: string;
  phone: string;
  isPrimary: boolean;
}

export interface MedicalProfile {
  residentName: string;
  bloodType: string;
  allergies: string;
  homeAddress: string;
  doctorName: string;
}

export interface CompanionAction {
  type: 'appliance' | 'night_path' | 'medication' | 'emergency';
  summary: string;
  payload: Record<string, unknown>;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'eco_car';
  text: string;
  timestamp: string;
  actions?: CompanionAction[];
  isError?: boolean;
}
