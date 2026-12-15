// GET /api/voices?lang=en|bn&gender=female|male  -> voices and models the page can offer
const { MODELS, DEFAULT_MODEL, PREBUILT, regionalVoices } = require('./_gemini');

module.exports = async (req, res) => {
  const key = process.env.GEMINI_API_KEY;
  const lang = req.query.lang === 'bn' ? 'bn' : 'en';
  const gender = req.query.gender === 'male' ? 'male' : 'female';
  const pre = PREBUILT[gender].map(v => v.toLowerCase());
  // regional list minus the ones already offered as Gemini voices
  const regional = (key ? await regionalVoices(key, lang, gender) : []).filter(v => !pre.includes(v.id.toLowerCase()));
  res.setHeader('Cache-Control', 's-maxage=3600');
  res.status(200).json({
    lang, gender,
    auto: PREBUILT[gender][0],
    regional,
    prebuilt: PREBUILT[gender],
    models: MODELS,
    defaultModel: DEFAULT_MODEL
  });
};
