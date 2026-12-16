import {
  Fan,
  Lightbulb,
  Lamp,
  Moon,
  Tv,
  Lock,
  Unlock,
  Thermometer,
  Coffee,
  Smartphone,
  Minus,
  Plus,
} from 'lucide-react';
import type { FanSpeed, SmartAppliancesState } from '../types';

interface PhoneRemoteControlsProps {
  appliances: SmartAppliancesState;
  largeText: boolean;
  onUpdateAppliances: (updater: (prev: SmartAppliancesState) => SmartAppliancesState) => void;
  onGoodnightMode: () => void;
  onAnnounceChange: (message: string) => void;
}

const FAN_SPEEDS: FanSpeed[] = ['off', 'low', 'medium', 'high'];

export function PhoneRemoteControls({
  appliances,
  largeText,
  onUpdateAppliances,
  onGoodnightMode,
  onAnnounceChange,
}: PhoneRemoteControlsProps) {
  const titleClass = largeText ? 'text-xl font-bold' : 'text-lg font-bold';

  const setFanSpeed = (speed: FanSpeed) => {
    onUpdateAppliances((prev) => ({
      ...prev,
      ceilingFan: { power: speed !== 'off', speed },
    }));
    onAnnounceChange(
      speed === 'off' ? 'Ceiling fan turned off.' : `Ceiling fan set to ${speed} speed.`
    );
  };

  const toggleLight = (
    key: 'bedroomLight' | 'bedsideLamp' | 'hallwayLight',
    label: string
  ) => {
    const nextPower = !appliances[key].power;
    onUpdateAppliances((prev) => ({
      ...prev,
      [key]: { ...prev[key], power: nextPower },
    }));
    onAnnounceChange(`${label} turned ${nextPower ? 'on' : 'off'}.`);
  };

  const setBedroomBrightness = (brightness: number) => {
    onUpdateAppliances((prev) => ({
      ...prev,
      bedroomLight: { power: brightness > 0, brightness },
    }));
  };

  const togglePower = (
    key: 'airConditioner' | 'livingRoomTv' | 'smartKettle',
    label: string
  ) => {
    const nextPower = !appliances[key].power;
    onUpdateAppliances((prev) => ({
      ...prev,
      [key]: { ...prev[key], power: nextPower },
    }));
    onAnnounceChange(`${label} turned ${nextPower ? 'on' : 'off'}.`);
  };

  const adjustAcTemp = (delta: number) => {
    const nextTemp = Math.min(80, Math.max(66, appliances.airConditioner.targetTemp + delta));
    onUpdateAppliances((prev) => ({
      ...prev,
      airConditioner: { power: true, targetTemp: nextTemp },
    }));
    onAnnounceChange(`Air conditioner set to ${nextTemp} degrees.`);
  };

  const toggleDoorLock = () => {
    const nextLocked = !appliances.frontDoorLock.locked;
    onUpdateAppliances((prev) => ({
      ...prev,
      frontDoorLock: { locked: nextLocked },
    }));
    onAnnounceChange(`Front door is now ${nextLocked ? 'locked safely' : 'unlocked'}.`);
  };

  const fanSpinClass =
    appliances.ceilingFan.power && appliances.ceilingFan.speed === 'high'
      ? 'animate-fan-high'
      : appliances.ceilingFan.power && appliances.ceilingFan.speed === 'medium'
        ? 'animate-fan-medium'
        : appliances.ceilingFan.power && appliances.ceilingFan.speed === 'low'
          ? 'animate-fan-low'
          : '';

  return (
    <section
      id="controls"
      aria-labelledby="controls-heading"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col h-full"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-teal-800 dark:text-teal-300 mb-1">
            <Smartphone className="w-4 h-4" aria-hidden="true" />
            <span>Phone &amp; Touch Remote</span>
          </div>
          <h2
            id="controls-heading"
            className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
          >
            Room, Fan &amp; Light Controls
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-300 mt-1">
            Large tap buttons to turn off fans, lights, and devices from your phone
          </p>
        </div>

        <button
          type="button"
          onClick={onGoodnightMode}
          className="min-h-[52px] px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-amber-500 dark:hover:bg-amber-400 text-white dark:text-slate-950 font-bold text-base inline-flex items-center gap-2.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Moon className="w-5 h-5" aria-hidden="true" />
          Goodnight: All Off
        </button>
      </div>

      {/* Systematic Device List */}
      <div className="divide-y divide-slate-200 dark:divide-slate-800 flex-1">
        {/* 1. Ceiling Fan with speed controls */}
        <div className="py-5 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                  appliances.ceilingFan.power
                    ? 'bg-teal-700 text-white dark:bg-teal-600'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                <Fan className={`w-6 h-6 ${fanSpinClass}`} aria-hidden="true" />
              </div>
              <div>
                <h3 className={`${titleClass} text-slate-900 dark:text-white`}>
                  Bedroom Ceiling Fan
                </h3>
                <p className="text-base text-slate-600 dark:text-slate-300">
                  {appliances.ceilingFan.power
                    ? `Running · ${appliances.ceilingFan.speed} speed`
                    : 'Currently Off'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setFanSpeed(appliances.ceilingFan.power ? 'off' : 'medium')}
              className={`min-h-[50px] min-w-[104px] px-5 py-2.5 rounded-xl font-bold text-base transition-colors cursor-pointer shrink-0 ${
                appliances.ceilingFan.power
                  ? 'bg-teal-700 hover:bg-teal-800 text-white dark:bg-teal-600'
                  : 'bg-slate-200 hover:bg-slate-300 text-slate-900 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              {appliances.ceilingFan.power ? 'Turn Off' : 'Turn On'}
            </button>
          </div>

          <div className="grid grid-cols-4 gap-2" role="group" aria-label="Ceiling fan speed">
            {FAN_SPEEDS.map((speed) => {
              const active = appliances.ceilingFan.speed === speed;
              return (
                <button
                  key={speed}
                  type="button"
                  onClick={() => setFanSpeed(speed)}
                  className={`min-h-[46px] rounded-xl font-semibold text-base capitalize transition-colors cursor-pointer border ${
                    active
                      ? 'bg-slate-900 text-white border-slate-900 dark:bg-teal-500 dark:text-slate-950 dark:border-teal-500'
                      : 'bg-slate-50 text-slate-800 border-slate-300 hover:bg-slate-100 dark:bg-slate-800/70 dark:text-slate-200 dark:border-slate-700'
                  }`}
                >
                  {speed}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Bedroom Main Light with dimmer */}
        <div className="py-5 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                  appliances.bedroomLight.power
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                <Lightbulb className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <h3 className={`${titleClass} text-slate-900 dark:text-white`}>
                  Bedroom Main Light
                </h3>
                <p className="text-base text-slate-600 dark:text-slate-300 font-mono-tabular">
                  {appliances.bedroomLight.power
                    ? `On · ${appliances.bedroomLight.brightness}% brightness`
                    : 'Currently Off'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => toggleLight('bedroomLight', 'Bedroom light')}
              className={`min-h-[50px] min-w-[104px] px-5 py-2.5 rounded-xl font-bold text-base transition-colors cursor-pointer shrink-0 ${
                appliances.bedroomLight.power
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                  : 'bg-slate-200 hover:bg-slate-300 text-slate-900 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              {appliances.bedroomLight.power ? 'Turn Off' : 'Turn On'}
            </button>
          </div>

          <div className="flex items-center gap-4">
            <label
              htmlFor="bedroom-dimmer"
              className="text-sm font-semibold text-slate-600 dark:text-slate-300 whitespace-nowrap"
            >
              Dimmer
            </label>
            <input
              id="bedroom-dimmer"
              type="range"
              min={10}
              max={100}
              step={10}
              value={appliances.bedroomLight.brightness}
              onChange={(e) => setBedroomBrightness(Number(e.target.value))}
              className="flex-1 h-3 accent-amber-500 cursor-pointer"
            />
            <span className="font-mono-tabular text-base font-bold w-12 text-right text-slate-800 dark:text-slate-200">
              {appliances.bedroomLight.brightness}%
            </span>
          </div>
        </div>

        {/* 3. Bedside Lamp & Hallway Light side by side */}
        <div className="py-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <div className="flex items-center gap-3 min-w-0">
              <Lamp
                className={`w-6 h-6 shrink-0 ${
                  appliances.bedsideLamp.power
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-slate-500'
                }`}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="font-bold text-base text-slate-900 dark:text-white truncate">
                  Bedside Lamp
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  {appliances.bedsideLamp.power ? 'On' : 'Off'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggleLight('bedsideLamp', 'Bedside lamp')}
              className={`min-h-[46px] px-4 rounded-xl font-bold text-base transition-colors cursor-pointer shrink-0 ${
                appliances.bedsideLamp.power
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                  : 'bg-slate-200 hover:bg-slate-300 text-slate-900 dark:bg-slate-700 dark:text-white'
              }`}
            >
              {appliances.bedsideLamp.power ? 'Off' : 'On'}
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <div className="flex items-center gap-3 min-w-0">
              <Lightbulb
                className={`w-6 h-6 shrink-0 ${
                  appliances.hallwayLight.power
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-slate-500'
                }`}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="font-bold text-base text-slate-900 dark:text-white truncate">
                  Hallway Light
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  {appliances.hallwayLight.power ? 'On' : 'Off'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggleLight('hallwayLight', 'Hallway light')}
              className={`min-h-[46px] px-4 rounded-xl font-bold text-base transition-colors cursor-pointer shrink-0 ${
                appliances.hallwayLight.power
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                  : 'bg-slate-200 hover:bg-slate-300 text-slate-900 dark:bg-slate-700 dark:text-white'
              }`}
            >
              {appliances.hallwayLight.power ? 'Off' : 'On'}
            </button>
          </div>
        </div>

        {/* 4. Air Conditioner Thermostat */}
        <div className="py-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                appliances.airConditioner.power
                  ? 'bg-teal-700 text-white dark:bg-teal-600'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
              }`}
            >
              <Thermometer className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <h3 className={`${titleClass} text-slate-900 dark:text-white`}>
                Room Air Conditioner
              </h3>
              <p className="text-base text-slate-600 dark:text-slate-300 font-mono-tabular">
                {appliances.airConditioner.power
                  ? `Cooling · ${appliances.airConditioner.targetTemp}°F`
                  : `Off · Set ${appliances.airConditioner.targetTemp}°F`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Decrease temperature"
              onClick={() => adjustAcTemp(-1)}
              className="min-h-[48px] min-w-[48px] rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center cursor-pointer"
            >
              <Minus className="w-5 h-5" aria-hidden="true" />
            </button>
            <span className="font-mono-tabular text-xl font-bold px-2 min-w-[60px] text-center text-slate-900 dark:text-white">
              {appliances.airConditioner.targetTemp}°F
            </span>
            <button
              type="button"
              aria-label="Increase temperature"
              onClick={() => adjustAcTemp(1)}
              className="min-h-[48px] min-w-[48px] rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center cursor-pointer"
            >
              <Plus className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => togglePower('airConditioner', 'Air conditioner')}
              className={`min-h-[48px] px-4 rounded-xl font-bold text-base transition-colors cursor-pointer ml-1 ${
                appliances.airConditioner.power
                  ? 'bg-teal-700 hover:bg-teal-800 text-white dark:bg-teal-600'
                  : 'bg-slate-200 hover:bg-slate-300 text-slate-900 dark:bg-slate-800 dark:text-slate-100'
              }`}
            >
              {appliances.airConditioner.power ? 'Off' : 'On'}
            </button>
          </div>
        </div>

        {/* 5. TV, Front Door Lock & Tea Kettle */}
        <div className="pt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => togglePower('livingRoomTv', 'Living room TV')}
            className={`min-h-[76px] p-3.5 rounded-xl border text-left flex flex-col justify-between transition-colors cursor-pointer ${
              appliances.livingRoomTv.power
                ? 'bg-teal-50 dark:bg-teal-950/60 border-teal-500 text-teal-950 dark:text-teal-100'
                : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-200'
            }`}
          >
            <div className="flex items-center justify-between w-full">
              <Tv className="w-5 h-5" aria-hidden="true" />
              <span className="text-sm font-bold">
                {appliances.livingRoomTv.power ? 'ON' : 'OFF'}
              </span>
            </div>
            <span className="font-bold text-base mt-2">Living TV</span>
          </button>

          <button
            type="button"
            onClick={toggleDoorLock}
            className={`min-h-[76px] p-3.5 rounded-xl border text-left flex flex-col justify-between transition-colors cursor-pointer ${
              appliances.frontDoorLock.locked
                ? 'bg-teal-50 dark:bg-teal-950/60 border-teal-500 text-teal-950 dark:text-teal-100'
                : 'bg-amber-50 dark:bg-amber-950/50 border-amber-500 text-amber-950 dark:text-amber-100'
            }`}
          >
            <div className="flex items-center justify-between w-full">
              {appliances.frontDoorLock.locked ? (
                <Lock className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Unlock className="w-5 h-5" aria-hidden="true" />
              )}
              <span className="text-sm font-bold">
                {appliances.frontDoorLock.locked ? 'LOCKED' : 'UNLOCKED'}
              </span>
            </div>
            <span className="font-bold text-base mt-2">Front Door</span>
          </button>

          <button
            type="button"
            onClick={() => togglePower('smartKettle', 'Smart tea kettle')}
            className={`min-h-[76px] p-3.5 rounded-xl border text-left flex flex-col justify-between transition-colors cursor-pointer ${
              appliances.smartKettle.power
                ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-500 text-amber-950 dark:text-amber-100'
                : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-200'
            }`}
          >
            <div className="flex items-center justify-between w-full">
              <Coffee className="w-5 h-5" aria-hidden="true" />
              <span className="text-sm font-bold">
                {appliances.smartKettle.power ? 'HEATING' : 'OFF'}
              </span>
            </div>
            <span className="font-bold text-base mt-2">Tea Kettle</span>
          </button>
        </div>
      </div>
    </section>
  );
}
