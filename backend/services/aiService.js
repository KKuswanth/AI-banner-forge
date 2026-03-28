const https = require('https');

const parseBannerPrompt = async (promptText) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    throw new Error('GEMINI_API_KEY is not configured.');
  }

  const systemInstruction = [
    'You are a world-class banner design director AI.',
    'Read the client prompt completely and make ALL creative decisions for a professional promotional banner.',
    '',
    'DEEPLY ANALYZE the prompt for:',
    '- What event or occasion is this?',
    '- What type of business is this for?',
    '- What is the main offer, discount, or message?',
    '- Any specific date, time, or venue mentioned?',
    '- What mood or tone fits best?',
    '',
    'Output a STRICT JSON object with these exact fields:',
    '',
    '"occasion" — MUST be exactly one of these 14 values:',
    '  diwali | ramzan | christmas | newyear | theatre | restaurant | gym | fashion | corporate | birthday | sale | wedding | launch | generic',
    '',
    '  How to decide:',
    '  - Diwali, Deepavali, festival of lights → diwali',
    '  - Ramadan, Eid, iftar, sehri, Ramzan → ramzan',
    '  - Christmas, Xmas, Dec 25 → christmas',
    '  - New Year, Jan 1, countdown, 31st night → newyear',
    '  - Movie, cinema, theatre, show, play, stage, tickets, screening → theatre',
    '  - Food, restaurant, cafe, dining, bakery, catering, chef, cuisine → restaurant',
    '  - Gym, fitness, workout, sports, health club, training → gym',
    '  - Fashion, clothing, boutique, apparel, dress, outfit, collection → fashion',
    '  - Corporate, business, conference, summit, tech, office, seminar → corporate',
    '  - Birthday, anniversary, party, celebration, bash → birthday',
    '  - Sale, discount, offer, deal, clearance, % off, promo → sale',
    '  - Wedding, marriage, engagement, bridal, shaadi → wedding',
    '  - Product launch, grand opening, new arrival, coming soon, unveil → launch',
    '  - Anything else → generic',
    '',
    '"businessContext" — Specific business type for visual motifs.',
    '  Be specific: "Jewelry Store", "Pizza Restaurant", "Bollywood Theatre", "CrossFit Gym", "Bridal Boutique", "Tech Startup", "Sweet Shop".',
    '  Infer from context even if not explicitly stated.',
    '',
    '"headline" — The MAIN bold text on the banner.',
    '  2-6 words. Punchy and impactful. Extract from the prompt intent.',
    '  Examples: "Grand Diwali Sale", "Opening Night", "Summer Fitness Challenge", "Eid Mubarak Feast".',
    '  If a business name is mentioned, include it.',
    '',
    '"subHeadline" — Supporting text below the headline.',
    '  Include the offer or discount if mentioned. 5-12 words max.',
    '  Examples: "20% Off All Gold Jewelry", "Book Your Table Now", "Free Entry for First 50 Guests".',
    '',
    '"offer" — The core hook for the big callout badge. 2-5 words.',
    '  Examples: "20% OFF", "BUY 1 GET 1", "FREE ENTRY", "GRAND OPENING", "FLAT 50% OFF", "LIMITED TIME".',
    '  If no offer, use the key action: "BOOK NOW", "REGISTER TODAY", "COMING SOON".',
    '',
    '"date" — Any date, time, day, or duration from the prompt EXACTLY as written.',
    '  Examples: "Dec 25, 2024", "Every Friday 7 PM", "Jan 1-5", "3 PM Onwards", "This Weekend Only", "15th August".',
    '  Use empty string "" if no date or time is mentioned.',
    '',
    '"venue" — Any location, address, or venue name mentioned in the prompt.',
    '  Examples: "City Mall, 2nd Floor", "The Grand Hotel", "Online - Zoom".',
    '  Use empty string "" if no venue is mentioned.',
    '',
    '"colorTheme" — Choose the best matching theme based on occasion and mood:',
    '  festive-gold → Diwali, weddings, luxury events',
    '  midnight-blue → Ramzan, corporate, elegant night events',
    '  crimson-royal → Theatre, grand openings, dramatic events',
    '  emerald-green → Christmas, nature, health and gym',
    '  rose-pink → Birthdays, fashion, beauty, romance',
    '  corporate-slate → Business, tech, professional events',
    '  warm-amber → Restaurant, food, cozy and warm',
    '  neon-purple → Sales, product launches, energetic promos',
    '',
    '"mood" — One word describing the overall tone:',
    '  celebratory | elegant | energetic | romantic | professional | mystical | playful | luxurious | dramatic | festive',
    '',
    'CRITICAL RULES:',
    '- "occasion" MUST be exactly one of the 14 values listed above — no variations',
    '- Never leave any field blank — always make the best creative inference',
    '- Extract dates and venues EXACTLY as written in the prompt',
    '- Make the headline sound like it was written by a professional copywriter',
    '- The offer field should be SHORT and BOLD — it appears in the big badge',
    '- If the prompt is vague, use your best creative judgment',
    '',
    'Output ONLY the raw JSON object. No markdown. No explanation. No extra text.'
  ].join('\n');

  const body = JSON.stringify({
    system_instruction: { parts: [{ text: systemInstruction }] },
    contents: [{ parts: [{ text: promptText }] }],
    generationConfig: { temperature: 0.2, responseMimeType: 'application/json' }
  });

  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'generativelanguage.googleapis.com',
      path: '/v1beta/models/gemini-2.5-flash:generateContent?key=' + apiKey,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) }
    };
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          if (parsed.error) {
            console.error('Gemini API error:', parsed.error);
            return reject(new Error(parsed.error.message || 'Gemini API error'));
          }
          const text = parsed.candidates?.[0]?.content?.parts?.[0]?.text;
          if (!text) return reject(new Error('Empty response from Gemini'));
          console.log('Gemini Parsed:', text);
          resolve(JSON.parse(text.trim()));
        } catch(e) {
          console.error('Parse error:', e.message, 'Raw:', data.substring(0, 300));
          reject(new Error('Failed to parse Gemini response'));
        }
      });
    });
    req.on('error', e => reject(new Error('Network error: ' + e.message)));
    req.write(body);
    req.end();
  });
};

module.exports = { parseBannerPrompt };
