// netlify/functions/translate-name.js
//
// Suggests how a child's first name is written in the book's language
// (e.g. "Adam" -> "آدم" for an Arabic book, "سارة" -> "Sara" for an English one,
// "Adam" -> "Адам" for a Russian book, "Adam" -> "亚当" for a Mandarin one).
// The parent always sees the suggestion and confirms or edits it before it is used,
// so this only needs to be a good first guess.
//
// POST { name, to: 'ar' | 'en' | 'de' | 'fr' | 'zh' | 'ru' }  ->  { name: '<suggestion>' }  (empty string if unsure)
// Uses OPENAI_API_KEY (already set for photo checks).

const json = (code, body) => ({ statusCode: code, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: JSON.stringify(body) });
const { normBookLang, nameInBookLang } = require('./_bookLangs');
const { overLimit } = require('./_rateLimit');
const TARGET = {
  en: 'English (Latin letters). Use the most common spelling used in the Gulf (UAE/Saudi) for that name',
  ar: 'Arabic script. Use the most common spelling used in the Gulf (UAE/Saudi) for that name',
  de: 'German (Latin letters, German spelling conventions, e.g. Mohammed, Jussuf, Sara)',
  fr: 'French (Latin letters, French spelling conventions, e.g. Mohamed, Youssef, Sarah)',
  ru: 'Russian (Cyrillic letters), using the standard Russian spelling of that name',
  zh: 'Simplified Chinese characters, using the standard Mandarin transliteration of that name (e.g. Adam -> 亚当, Sara -> 萨拉), without any middle dot or Latin letters',
};

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' });
  let p;
  try { p = JSON.parse(event.body || '{}'); } catch { return json(400, { error: 'Invalid request.' }); }
  const name = String(p.name || '').trim().slice(0, 40);
  const to = normBookLang(p.to);
  if (!name || !/^[\p{L}\p{M}' \-]+$/u.test(name)) return json(400, { error: 'Invalid name.' });
  if (!process.env.OPENAI_API_KEY) return json(200, { name: '' });
  // Security fix (8 Dec 2026): public endpoint on our OpenAI key -> at most 60 suggestions an hour per
  // network address. Over the limit we just return no suggestion; the parent types the name themselves.
  if (await overLimit('translate_name', event, 60, 60)) return json(200, { name: '' });

  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        temperature: 0,
        max_tokens: 20,
        messages: [
          { role: 'system', content: `You write children's first names in ${TARGET[to]}. Reply with the name only: no quotes, no punctuation, no explanation. If the input is not a name, reply with nothing.` },
          { role: 'user', content: name },
        ],
      }),
    });
    if (!res.ok) return json(200, { name: '' });
    const d = await res.json();
    let out = String((d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content) || '').trim().replace(/[".،.。·•]/g, '').slice(0, 40);
    // Only accept an answer that is actually in the requested script.
    if (!nameInBookLang(to, out)) out = '';
    if (to === 'en' || to === 'de' || to === 'fr' || to === 'ru') out = out.replace(/(^|[\s'-])(\p{L})/gu, (m, a, c) => a + c.toUpperCase());
    return json(200, { name: out });
  } catch (e) {
    console.warn('translate-name failed', e);
    return json(200, { name: '' });
  }
};
