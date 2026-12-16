import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import dotenv from 'dotenv';
import { agent, createOmega, createProviderFromModel, tool } from '@future-agi/omega-core';

dotenv.config();

// 1. Werkende custom provider met generate() functie voor grok.com
const grokComProvider = {
  id: 'grok-com',
  supports: ['text'],
  async generate(req) {
    const messages = (req.messages || []).map(m => ({
      role: m.role || 'user',
      content: typeof m.content === 'string' ? m.content : JSON.stringify(m.content)
    }));

    const baseUrl = (process.env.GROK_COM_BASE_URL || 'https://grok.com').replace(/\/$/, '');
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.XAI_API_KEY}`
      },
      body: JSON.stringify({
        model: process.env.GROK_COM_MODEL || 'grok-4',
        messages
      })
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`grok-com ${res.status}: ${errText}`);
    }

    const data = await res.json();
    const content = data.choices?.[0]?.message?.content ?? data.content ?? JSON.stringify(data);
    return { content };
  }
};

// 2. Werkende OpenRouter fallbacks als reserve (als grok.com een ander eindpunt gebruikt)
const FALLBACK_MODELS = [
  'openrouter:openrouter/free',
  'openrouter:google/gemma-4-31b-it:free'
];

const baseProviders = [
  { id: 'grok-com', provider: grokComProvider },
  ...FALLBACK_MODELS.map((m) => ({
    id: m,
    provider: createProviderFromModel(m)
  }))
];

let activeIndex = 0;

const fallbackProvider = {
  id: 'grok-com',
  supports: ['text'],
  async generate(req) {
    let lastErr;
    let tried = 0;
    while (tried < baseProviders.length) {
      const { id, provider } = baseProviders[activeIndex % baseProviders.length];
      activeIndex = (activeIndex + 1) % baseProviders.length;
      tried++;
      try {
        return await provider.generate(req);
      } catch (err) {
        lastErr = err;
        console.warn(`[Fallback] ${id} mislukt (${err.message}), probeer volgend model...`);
      }
    }
    throw lastErr;
  }
};

const readFile = tool({
  name: 'read_file',
  description: 'Lees een bestand uit de projectmap',
  inputSchema: { filename: 'string' },
  execute: ({ filename }) => fs.readFileSync(path.resolve(filename), 'utf8')
});

const writeFile = tool({
  name: 'write_file',
  description: 'Schrijf of overschrijf een bestand in de projectmap',
  inputSchema: { filename: 'string', content: 'string' },
  execute: ({ filename, content }) => {
    fs.writeFileSync(path.resolve(filename), content, 'utf8');
    return `Bestand ${filename} succesvol opgeslagen!`;
  }
});

const runCmd = tool({
  name: 'run_cmd',
  description: 'Voer een Node-commando uit in de projectmap',
  inputSchema: { command: 'string' },
  execute: ({ command }) => execSync(command, { encoding: 'utf8' })
});

export const shopManager = agent({
  id: 'shop-manager',
  name: 'Tik@ToYs Manager',
  instructions: 'Je bent de autonome webshop-manager van Tik@ToYs in C:\\Users\\einge\\omega-project. Gebruik read_file, write_file en run_cmd om bestanden direct aan te passen en te testen. Houd je antwoorden beknopt.',
  model: 'grok-com',
  tools: [readFile, writeFile, runCmd],
  providers: [fallbackProvider]
});

export const app = (studio) => createOmega({
  ...studio,
  agents: [shopManager],
  providers: [fallbackProvider]
});
