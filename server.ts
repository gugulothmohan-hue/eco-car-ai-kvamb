import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const companionTools = [
  {
    type: 'function' as const,
    name: 'controlAppliance',
    description:
      'Turn smart-home appliances on or off, adjust fan speed, dim bedroom light, change AC temperature, lock front door, or activate Goodnight Mode (turns off fan, lights, TV, locks door, and turns on night light path).',
    parameters: {
      type: 'object',
      properties: {
        target: {
          type: 'string',
          enum: [
            'ceiling_fan',
            'bedroom_light',
            'bedside_lamp',
            'hallway_light',
            'air_conditioner',
            'living_room_tv',
            'front_door_lock',
            'smart_kettle',
            'goodnight_mode',
            'all_lights_off',
          ],
          description: 'Which appliance or preset mode to control.',
        },
        power: {
          type: 'boolean',
          description: 'True to turn ON (or lock for front_door_lock), false to turn OFF (or unlock).',
        },
        fanSpeed: {
          type: 'string',
          enum: ['off', 'low', 'medium', 'high'],
          description: 'Optional fan speed when target is ceiling_fan.',
        },
        brightness: {
          type: 'number',
          description: 'Optional brightness percentage 10 to 100 when target is bedroom_light.',
        },
        targetTemp: {
          type: 'number',
          description: 'Optional thermostat temperature in Fahrenheit (66 to 80) for air_conditioner.',
        },
      },
      required: ['target'],
    },
  },
  {
    type: 'function' as const,
    name: 'setNightLightPath',
    description:
      'Turn the floor night-light walking path on or off, change its destination room, change walking arrow direction (forward from bed or return_to_bed), or shift wall side (left_wall, center_corridor, right_wall), brightness, or color tone.',
    parameters: {
      type: 'object',
      properties: {
        enabled: {
          type: 'boolean',
          description: 'Whether the night light path should be turned on or off.',
        },
        destination: {
          type: 'string',
          enum: ['bathroom', 'kitchen', 'living_room', 'front_hall'],
          description: 'Destination room for the illuminated walking path.',
        },
        directionMode: {
          type: 'string',
          enum: ['forward', 'return_to_bed'],
          description: 'Arrow direction: forward (from bed to room) or return_to_bed (back to bed).',
        },
        wallTrack: {
          type: 'string',
          enum: ['left_wall', 'center_corridor', 'right_wall'],
          description: 'Which side of the corridor the night light path illuminates.',
        },
        brightness: {
          type: 'number',
          description: 'Brightness percentage from 20 to 100.',
        },
        colorTone: {
          type: 'string',
          enum: ['warm_amber', 'soft_emerald', 'moon_white'],
          description: 'Gentle nighttime light color tone.',
        },
      },
    },
  },
  {
    type: 'function' as const,
    name: 'manageMedication',
    description:
      'Mark a scheduled medication as taken or untaken, or add a new custom pill/care reminder.',
    parameters: {
      type: 'object',
      properties: {
        action: {
          type: 'string',
          enum: ['mark_taken', 'mark_untaken', 'add_reminder'],
          description: 'Action to perform on medications.',
        },
        medicationName: {
          type: 'string',
          description: 'Name of the medication or reminder (e.g. Aspirin, Morning Blood Pressure Pill).',
        },
        dosage: {
          type: 'string',
          description: 'Dosage or short instruction when adding a reminder (e.g. 1 tablet with water).',
        },
        time: {
          type: 'string',
          description: 'Reminder time in 24-hour HH:MM format (e.g. 20:00) when adding a reminder.',
        },
        notes: {
          type: 'string',
          description: 'Optional care notes when adding a reminder.',
        },
      },
      required: ['action', 'medicationName'],
    },
  },
  {
    type: 'function' as const,
    name: 'triggerEmergencyCheck',
    description:
      'Trigger the Emergency SOS alert or caregiver notification immediately when the user says they fell, feel dizzy, need urgent help, or ask to call their caregiver/emergency contact.',
    parameters: {
      type: 'object',
      properties: {
        reason: {
          type: 'string',
          description: 'Short description of why emergency help was requested.',
        },
        urgent: {
          type: 'boolean',
          description: 'True if immediate emergency alert modal should open.',
        },
      },
      required: ['reason', 'urgent'],
    },
  },
];

interface CompanionChatBody {
  message?: string;
  history?: Array<{ sender: 'user' | 'eco_car'; text: string }>;
  homeState?: {
    appliances?: Record<string, unknown>;
    nightLightPath?: Record<string, unknown>;
    medications?: Array<{
      id: string;
      name: string;
      dosage: string;
      time: string;
      period: string;
      takenToday: boolean;
    }>;
    residentName?: string;
  };
}

function summarizeAction(name: string, args: Record<string, unknown>): {
  type: 'appliance' | 'night_path' | 'medication' | 'emergency';
  summary: string;
  payload: Record<string, unknown>;
} {
  if (name === 'controlAppliance') {
    const target = String(args.target ?? 'appliance');
    if (target === 'goodnight_mode') {
      return {
        type: 'appliance',
        summary: 'Goodnight Mode enabled · Fan & main lights turned off, night path active',
        payload: args,
      };
    }
    if (target === 'all_lights_off') {
      return {
        type: 'appliance',
        summary: 'All room lights turned off',
        payload: args,
      };
    }
    const labelMap: Record<string, string> = {
      ceiling_fan: 'Ceiling Fan',
      bedroom_light: 'Bedroom Light',
      bedside_lamp: 'Bedside Lamp',
      hallway_light: 'Hallway Light',
      air_conditioner: 'Air Conditioner',
      living_room_tv: 'Living Room TV',
      front_door_lock: 'Front Door Lock',
      smart_kettle: 'Smart Kettle',
    };
    const label = labelMap[target] ?? target;
    let stateLabel = args.power === false ? 'turned Off' : 'turned On';
    if (target === 'front_door_lock') {
      stateLabel = args.power === false ? 'Unlocked' : 'Locked';
    } else if (target === 'ceiling_fan' && args.fanSpeed) {
      stateLabel = args.fanSpeed === 'off' ? 'turned Off' : `set to ${String(args.fanSpeed)} speed`;
    } else if (target === 'air_conditioner' && typeof args.targetTemp === 'number') {
      stateLabel = `set to ${args.targetTemp}°F`;
    }
    return {
      type: 'appliance',
      summary: `${label} ${stateLabel}`,
      payload: args,
    };
  }

  if (name === 'setNightLightPath') {
    const parts: string[] = [];
    if (args.enabled === false) parts.push('Night Light Path turned Off');
    else parts.push('Night Light Path On');
    if (args.destination) parts.push(`to ${String(args.destination).replace('_', ' ')}`);
    if (args.directionMode) {
      parts.push(args.directionMode === 'return_to_bed' ? '(returning to bed)' : '(forward guide)');
    }
    if (args.wallTrack) parts.push(`along ${String(args.wallTrack).replace('_', ' ')}`);
    return {
      type: 'night_path',
      summary: parts.join(' '),
      payload: args,
    };
  }

  if (name === 'manageMedication') {
    const med = String(args.medicationName ?? 'Medication');
    if (args.action === 'mark_taken') {
      return {
        type: 'medication',
        summary: `${med} marked as taken`,
        payload: args,
      };
    }
    if (args.action === 'mark_untaken') {
      return {
        type: 'medication',
        summary: `${med} marked as pending`,
        payload: args,
      };
    }
    return {
      type: 'medication',
      summary: `Added reminder: ${med}${args.time ? ` at ${String(args.time)}` : ''}`,
      payload: args,
    };
  }

  return {
    type: 'emergency',
    summary: `Emergency SOS activated (${String(args.reason ?? 'User requested help')})`,
    payload: args,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/companion/chat', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({
          error: 'GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets.',
        });
      }

      const body = (req.body ?? {}) as CompanionChatBody;
      const userMessage = typeof body.message === 'string' ? body.message.trim() : '';
      if (!userMessage) {
        return res.status(400).json({ error: 'Please say or type a message for Eco-Car AI.' });
      }

      const homeState = body.homeState ?? {};
      const recentHistory = Array.isArray(body.history) ? body.history.slice(-8) : [];

      const historyText = recentHistory
        .map((m) => `${m.sender === 'user' ? 'Resident' : 'ECO-CAR AI'}: ${m.text}`)
        .join('\n');

      const systemInstruction = [
        'You are ECO-CAR AI, a warm, gentle, respectful talking smart-home and elderly care companion robot.',
        'Speak in clear, reassuring, easy-to-read plain sentences (2 to 4 short sentences max) suitable to be read aloud to a senior resident.',
        'Never use markdown formatting like asterisks, bold symbols, bullet lists, or technical codes in your spoken reply.',
        'Whenever the resident asks to turn on/off a fan, light, lamp, AC, TV, door lock, kettle, goodnight mode, change the night light walking path direction/destination/wall side, mark or add a medication reminder, or asks for emergency help, ALWAYS call the appropriate function tool first.',
        `Resident name: ${homeState.residentName || 'Friend'}.`,
        `Current smart-home state JSON: ${JSON.stringify({
          appliances: homeState.appliances,
          nightLightPath: homeState.nightLightPath,
          medications: homeState.medications,
        })}`,
      ].join('\n');

      const contextualPrompt = historyText
        ? `Recent conversation:\n${historyText}\n\nResident just said: "${userMessage}"`
        : userMessage;

      const interaction1 = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: contextualPrompt,
        system_instruction: systemInstruction,
        tools: companionTools,
        store: false,
      });

      const functionCalls = (interaction1.steps ?? []).filter(
        (step): step is Extract<typeof step, { type: 'function_call' }> =>
          step.type === 'function_call'
      );

      if (functionCalls.length > 0) {
        const actions = functionCalls.map((call) => {
          const args = (call.arguments ?? {}) as Record<string, unknown>;
          return summarizeAction(call.name, args);
        });

        const resultSteps = functionCalls.map((call, index) => ({
          type: 'function_result' as const,
          call_id: call.id,
          name: call.name,
          result: JSON.stringify({
            status: 'applied',
            summary: actions[index]?.summary ?? 'Done',
          }),
        }));

        const interaction2 = await ai.interactions.create({
          model: 'gemini-4-hydrogen',
          input: [
            { type: 'user_input', content: [{ type: 'text', text: contextualPrompt }] },
            ...(interaction1.steps ?? []),
            ...resultSteps,
          ],
          system_instruction: systemInstruction,
          tools: companionTools,
          store: false,
        });

        const reply =
          interaction2.output_text?.trim() ||
          actions.map((a) => a.summary).join('. ') + '.';

        return res.json({ reply, actions });
      }

      const reply =
        interaction1.output_text?.trim() ||
        'I am right here with you. How can I help around the home right now?';

      return res.json({ reply, actions: [] });
    } catch (error) {
      console.error('ECO-CAR AI chat error:', error);
      const message =
        error instanceof Error ? error.message : 'Unable to reach Eco-Car AI right now.';
      return res.status(500).json({
        error: `Eco-Car AI had trouble responding: ${message}`,
      });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ECO-CAR AI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start ECO-CAR AI server:', err);
  process.exit(1);
});
