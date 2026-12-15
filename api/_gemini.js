// Shared Gemini TTS helpers. Files starting with "_" are not exposed as endpoints by Vercel.
const API = 'https://generativelanguage.googleapis.com/v1beta';

const MODELS = ['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts'];
const DEFAULT_MODEL = MODELS.includes(process.env.GEMINI_TTS_MODEL) ? process.env.GEMINI_TTS_MODEL : MODELS[0];

// Gemini prebuilt voices (first one is the fallback for "Auto")
const PREBUILT = {
  female: ['Kore', 'Aoede', 'Leda', 'Zephyr', 'Sulafat', 'Achernar', 'Despina'],
  male: ['Charon', 'Puck', 'Fenrir', 'Orus', 'Algenib', 'Alnilam', 'Iapetus']
};

// Regional voice lookups, tried in order
const LOCALES = { bn: ['bn-BD'], en: ['en-US', 'en-GB'] };

const cache = {};

// Returns [{ id, label, language }] of regional voices for a language and gender
async function regionalVoices(key, lang, gender) {
  const ck = lang + ':' + gender;
  if (cache[ck]) return cache[ck];
  const out = [];
  for (const code of LOCALES[lang] || []) {
    try {
      const r = await fetch(`${API}/voices?language_code=${code}&gender=${gender}&page_size=50`,
        { headers: { 'x-goog-api-key': key } });
      if (!r.ok) continue;
      const j = await r.json();
      for (const v of j.voices || []) {
        if (v.gender && String(v.gender).toLowerCase() !== gender) continue;
        const id = v.id || v.name;
        if (!id || out.some(o => o.id === id)) continue;
        out.push({ id, label: v.display_name || v.displayName || id, language: v.language_code || v.languageCode || code });
      }
    } catch (_) { /* ignore, prebuilt voices still work */ }
  }
  cache[ck] = out;
  return out;
}

module.exports = { API, MODELS, DEFAULT_MODEL, PREBUILT, regionalVoices };
