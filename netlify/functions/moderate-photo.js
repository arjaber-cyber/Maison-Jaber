// netlify/functions/moderate-photo.js
//
// Runs an uploaded photo through OpenAI's free Moderation API before it's
// allowed into an order. This is a content-policy check only -- it flags
// clearly inappropriate content. It does NOT attempt to verify age or
// identity; the parent already tells us the child's age directly in the
// form, and age-estimation from a photo is unreliable technology that
// isn't needed here.
//
// Paired with a separate, free, client-side face-presence check (see
// personalize.html) that confirms a clear face is visible before this
// function is even called -- so this endpoint is only hit once already
// likely to be a real, usable photo, keeping API usage minimal.
//
// SETUP: requires OPENAI_API_KEY in Netlify environment variables.
// Cost: OpenAI's moderation endpoint (omni-moderation-latest) is free.

const { overLimit } = require('./_rateLimit');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
  }
  // Security fix (8 Dec 2026): this endpoint is public and sends images through our OpenAI key,
  // so each network address gets at most 40 checks an hour (a real order needs a handful).
  // The pages "fail open" on a non-OK answer, so a genuine customer is never blocked by this.
  if (await overLimit('moderate_photo', event, 40, 60)) {
    return { statusCode: 429, body: JSON.stringify({ error: 'Too many photo checks. Please try again later.' }) };
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Photo checking isn\'t set up yet -- add OPENAI_API_KEY in Netlify environment variables, then redeploy.' })
    };
  }

  let payload;
  try {
    payload = JSON.parse(event.body);
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: 'Invalid request.' }) };
  }

  const { base64Data, mimeType } = payload;
  if (!base64Data || !mimeType) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Missing image data.' }) };
  }
  if (!/^image\/(jpeg|jpg|png|webp|heic|heif|gif)$/i.test(String(mimeType)) || String(base64Data).length > 9 * 1024 * 1024) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Please upload a photo (JPG, PNG or WebP) under 6 MB.' }) };
  }

  try {
    const res = await fetch('https://api.openai.com/v1/moderations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'omni-moderation-latest',
        input: [{ type: 'image_url', image_url: { url: `data:${mimeType};base64,${base64Data}` } }],
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error('OpenAI moderation error:', errText);
      return { statusCode: 502, body: JSON.stringify({ error: 'Could not check this photo right now. Please try again.' }) };
    }

    const data = await res.json();
    const result = data.results && data.results[0];
    const flagged = result ? result.flagged : false;

    return {
      statusCode: 200,
      body: JSON.stringify({ approved: !flagged })
    };
  } catch (err) {
    console.error('moderate-photo error:', err);
    return { statusCode: 500, body: JSON.stringify({ error: 'Something went wrong checking this photo. Please try again.' }) };
  }
};
