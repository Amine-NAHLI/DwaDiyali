import { NextRequest, NextResponse } from 'next/server';

// Server-side in-memory cache to save API quotas and provide instant 0ms playback
const audioCache = new Map<string, { buffer: Buffer; contentType: string }>();

// Darija & Arabic dedicated model (ElevenLabs Charlie - validated for Arabic phonetics & Moroccan Darija)
const ELEVENLABS_VOICE_ID = 'IKne3meq5aSn9XLyUdCD';

// ChatGPT official voice for French and English:
// 'nova' is cheerful, active, smiling and energetic (matches the Maple voice style in the ChatGPT app)
const OPENAI_VOICE = 'nova';

function normalizeSpeechText(rawText: string, language: string): string {
  let text = rawText.trim();

  if (language === 'darija' || language === 'ar') {
    // 1. Transliterate brand names written in Latin into natural Arabic script BEFORE stripping Latin
    const brandMap: Record<string, string> = {
      raciper: 'راسيبر',
      effipred: 'إيفيبريد',
      difal: 'ديفال',
      ixor: 'إيكسور',
      'magfil plus': 'ماغفيل بلوس',
      magfil: 'ماغفيل',
      doliprane: 'دوليبران',
      paracetamol: 'باراسيتامول',
      aspirine: 'أسبرين',
      aspegic: 'أسبيجيك',
      amoxicilline: 'أموكسيسيلين',
      augmentin: 'أوغمانتان',
      spasfon: 'سباسفون',
      panadol: 'بانادول',
      esomeprazole: 'إيسوميبرازول',
      omeprazole: 'أوميبرازول',
      prednisolone: 'بريدنيزولون',
      diclofenac: 'ديكلوفيناك',
      nelfinavir: 'نيلفينافير',
      'dr. pilly': 'دكتور بيلي',
      'dr pilly': 'دكتور بيلي',
      'dr.': 'دكتور',
    };

    for (const [latin, arabic] of Object.entries(brandMap)) {
      const reg = new RegExp(`\\b${latin}\\b`, 'gi');
      text = text.replace(reg, arabic);
    }

    // 2. Remove Latin parentheses like (RACIPER), (DIFAL), (EFFIPRED)
    text = text.replace(/\([A-Za-z0-9\s-]+\)/g, '');

    // 3. Normalize technical acronyms into Arabic
    text = text.replace(/\bRGO\b/gi, 'ارتجاع المريء');
    text = text.replace(/\bAINS\b/gi, 'مضادات الالتهاب');
    text = text.replace(/\bIPP\b/gi, 'مضادات الحموضة');
    text = text.replace(/\bVIH\b/gi, 'فيروس نقص المناعة');

    // 4. Normalize dosages and numbers to spoken Arabic words
    if (language === 'darija') {
      text = text.replace(/\b20\s*mg\b/gi, 'عشرين ميليغرام');
      text = text.replace(/\b40\s*mg\b/gi, 'أربعين ميليغرام');
      text = text.replace(/\b50\s*mg\b/gi, 'خمسين ميليغرام');
      text = text.replace(/\b100\s*mg\b/gi, 'مية ميليغرام');
      text = text.replace(/\b500\s*mg\b/gi, 'خمسمية ميليغرام');
      text = text.replace(/\b1000\s*mg\b/gi, 'ألف ميليغرام');
      text = text.replace(/\b1\s*g\b/gi, 'غرام واحد');
      text = text.replace(/\b43\s*mg\b/gi, 'ثلاثة وأربعين ميليغرام');
      text = text.replace(/\b765\s*mg\b/gi, 'سبعمية وخمسة وستين ميليغرام');
      text = text.replace(/\b375\s*mg\b/gi, 'ثلاثمية وخمسة وسبعين ميليغرام');
      text = text.replace(/\b43\s*ملغ\b/g, 'ثلاثة وأربعين ميليغرام');
      text = text.replace(/\b765\s*ملغ\b/g, 'سبعمية وخمسة وستين ميليغرام');
      text = text.replace(/\b20\s*ملغ\b/g, 'عشرين ميليغرام');
      text = text.replace(/\b40\s*ملغ\b/g, 'أربعين ميليغرام');
      text = text.replace(/\b50\s*ملغ\b/g, 'خمسين ميليغرام');
      text = text.replace(/\b500\s*ملغ\b/g, 'خمسمية ميليغرام');
      text = text.replace(/\b1000\s*ملغ\b/g, 'ألف ميليغرام');
      text = text.replace(/\b24h\b/gi, 'أربعة وعشرين ساعة');
      text = text.replace(/\b141\b/g, 'مية وواحد وأربعين');
    } else {
      text = text.replace(/\b20\s*mg\b/gi, 'عشرون مليغراماً');
      text = text.replace(/\b40\s*mg\b/gi, 'أربعون مليغراماً');
      text = text.replace(/\b50\s*mg\b/gi, 'خمسون مليغراماً');
      text = text.replace(/\b100\s*mg\b/gi, 'مئة مليغرام');
      text = text.replace(/\b500\s*mg\b/gi, 'خمسمائة مليغرام');
      text = text.replace(/\b1000\s*mg\b/gi, 'ألف مليغرام');
      text = text.replace(/\b1\s*g\b/gi, 'غرام واحد');
      text = text.replace(/\b43\s*mg\b/gi, 'ثلاثة وأربعون مليغراماً');
      text = text.replace(/\b765\s*mg\b/gi, 'سبعمائة وخمسة وستون مليغراماً');
      text = text.replace(/\b375\s*mg\b/gi, 'ثلاثمائة وخمسة وسبعون مليغراماً');
      text = text.replace(/\b43\s*ملغ\b/g, 'ثلاثة وأربعون مليغراماً');
      text = text.replace(/\b765\s*ملغ\b/g, 'سبعمائة وخمسة وستون مليغراماً');
      text = text.replace(/\b20\s*ملغ\b/g, 'عشرون مليغراماً');
      text = text.replace(/\b40\s*ملغ\b/g, 'أربعون مليغراماً');
      text = text.replace(/\b50\s*ملغ\b/g, 'خمسون مليغراماً');
      text = text.replace(/\b500\s*ملغ\b/g, 'خمسمائة مليغرام');
      text = text.replace(/\b1000\s*ملغ\b/g, 'ألف مليغرام');
      text = text.replace(/\b24h\b/gi, 'أربع وعشرون ساعة');
      text = text.replace(/\b141\b/g, 'مئة وواحد وأربعين');
    }

    // Replace any remaining `ملغ` with `ميليغرام`
    text = text.replace(/ملغ/g, 'ميليغرام');

    // 5. Convert English punctuation into natural Arabic punctuation for smooth pauses
    text = text.replace(/,/g, '،');
    text = text.replace(/\?/g, '؟');
    text = text.replace(/;/g, '؛');
    text = text.replace(/[:]/g, ' : ');

    // 6. Clean up any remaining isolated English words or symbols that confuse ElevenLabs Arabic
    text = text.replace(/[A-Za-z]+/g, '');
    text = text.replace(/[()]/g, '');
    text = text.replace(/\s{2,}/g, ' ').trim();
  } else if (language === 'fr') {
    // French fluency normalization
    text = text.replace(/\bDr\.?\s*Pilly\b/gi, 'Docteur Pilli');
    text = text.replace(/\bDr\.?\b/gi, 'Docteur');
    text = text.replace(/\b20\s*mg\b/gi, 'vingt milligrammes');
    text = text.replace(/\b40\s*mg\b/gi, 'quarante milligrammes');
    text = text.replace(/\b50\s*mg\b/gi, 'cinquante milligrammes');
    text = text.replace(/\b100\s*mg\b/gi, 'cent milligrammes');
    text = text.replace(/\b500\s*mg\b/gi, 'cinq cents milligrammes');
    text = text.replace(/\b1000\s*mg\b/gi, 'mille milligrammes');
    text = text.replace(/\b43\s*mg\b/gi, 'quarante-trois milligrammes');
    text = text.replace(/\b765\s*mg\b/gi, 'sept cent soixante-cinq milligrammes');
    text = text.replace(/\b375\s*mg\b/gi, 'trois cent soixante-quinze milligrammes');
    text = text.replace(/\b1\s*g\b/gi, 'un gramme');
    text = text.replace(/\b(\d+)\s*mg\b/gi, '$1 milligrammes');
    text = text.replace(/\bIPP\b/g, "protecteurs gastriques");
    text = text.replace(/\bAINS\b/g, 'anti-inflammatoires');
    text = text.replace(/\bRGO\b/g, 'reflux gastro-œsophagien');
    text = text.replace(/\bVIH\b/g, 'virus du sida');
    text = text.replace(/\bAVC\b/g, 'accident vasculaire cérébral');
    text = text.replace(/\bORL\b/g, 'oto-rhino-laryngologie');
    text = text.replace(/\b24h\b/gi, 'vingt-quatre heures');
    text = text.replace(/\b1x\b/gi, 'une fois');
    text = text.replace(/\b2x\b/gi, 'deux fois');
    text = text.replace(/\b3x\b/gi, 'trois fois');
    text = text.replace(/\(([^)]+)\)/g, ', $1,');
    text = text.replace(/\//g, ' ou ');
    text = text.replace(/\s{2,}/g, ' ').trim();
  } else if (language === 'en') {
    text = text.replace(/\bDr\.?\s*Pilly\b/gi, 'Doctor Pilly');
    text = text.replace(/\bDr\.?\b/gi, 'Doctor');
    text = text.replace(/\b20\s*mg\b/gi, 'twenty milligrams');
    text = text.replace(/\b40\s*mg\b/gi, 'forty milligrams');
    text = text.replace(/\b50\s*mg\b/gi, 'fifty milligrams');
    text = text.replace(/\b100\s*mg\b/gi, 'one hundred milligrams');
    text = text.replace(/\b500\s*mg\b/gi, 'five hundred milligrams');
    text = text.replace(/\b1000\s*mg\b/gi, 'one thousand milligrams');
    text = text.replace(/\b43\s*mg\b/gi, 'forty-three milligrams');
    text = text.replace(/\b765\s*mg\b/gi, 'seven hundred and sixty-five milligrams');
    text = text.replace(/\b375\s*mg\b/gi, 'three hundred and seventy-five milligrams');
    text = text.replace(/\b1\s*g\b/gi, 'one gram');
    text = text.replace(/\b(\d+)\s*mg\b/gi, '$1 milligrams');
    text = text.replace(/\bPPI\b/g, 'proton pump inhibitors');
    text = text.replace(/\bNSAID\b/g, 'anti-inflammatory medication');
    text = text.replace(/\bGERD\b/g, 'acid reflux disease');
    text = text.replace(/\b24h\b/gi, 'twenty-four hours');
    text = text.replace(/\(([^)]+)\)/g, ', $1,');
    text = text.replace(/\//g, ' or ');
    text = text.replace(/\s{2,}/g, ' ').trim();
  }

  return text;
}

export async function POST(req: NextRequest) {
  try {
    const { text, language = 'fr', voiceId } = await req.json();

    if (!text || typeof text !== 'string') {
      return NextResponse.json({ error: 'Text parameter is required' }, { status: 400 });
    }

    const normalizedText = normalizeSpeechText(text, language);

    // Darija AND Standard Arabic use ElevenLabs Charlie (OpenAI does not pronounce Arabic/Darija natively)
    const isArabicOrDarija = language === 'darija' || language === 'ar';
    const provider = isArabicOrDarija ? 'elevenlabs' : 'openai';
    const cacheKey = `${provider}:${language}:${voiceId || 'default'}:${normalizedText}`;

    // 1. Serve from in-memory cache if previously generated
    if (audioCache.has(cacheKey)) {
      const cached = audioCache.get(cacheKey)!;
      return new Response(new Uint8Array(cached.buffer), {
        headers: {
          'Content-Type': cached.contentType,
          'Cache-Control': 'public, max-age=604800, immutable',
          'X-Cache': 'HIT',
        },
      });
    }

    let audioBuffer: Buffer;
    const contentType = 'audio/mpeg';

    // 2. DARIJA & ARABE -> ElevenLabs Charlie with extra "Happy / Smiling" settings
    if (isArabicOrDarija) {
      const elevenKey = process.env.ELEVENLABS_API_KEY;
      if (!elevenKey) {
        return NextResponse.json(
          { error: 'ELEVENLABS_API_KEY is not configured in .env.local' },
          { status: 500 }
        );
      }

      const voice = voiceId || ELEVENLABS_VOICE_ID;
      const elevenRes = await fetch(
        `https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_128`,
        {
          method: 'POST',
          headers: {
            'xi-api-key': elevenKey,
            'Content-Type': 'application/json',
            Accept: 'audio/mpeg',
          },
          body: JSON.stringify({
            text: normalizedText,
            model_id: 'eleven_multilingual_v2',
            voice_settings: {
              stability: 0.38,          // Stabilité optimale pour fluidité arabe et darija
              similarity_boost: 0.85,
              style: 0.35,              // Expressivité chaleureuse, bienveillante et rassurante
              use_speaker_boost: true,
            },
          }),
        }
      );

      if (!elevenRes.ok) {
        const errText = await elevenRes.text();
        console.error('ElevenLabs API error for Arabic/Darija:', elevenRes.status, errText);
        return NextResponse.json(
          { error: 'ElevenLabs Arabic/Darija generation failed', details: errText },
          { status: elevenRes.status }
        );
      }

      const arr = await elevenRes.arrayBuffer();
      audioBuffer = Buffer.from(arr);
    } else {
      // 3. FRENCH & ENGLISH -> OpenAI ChatGPT Official Voice (tts-1-hd, voice: nova)
      // 'nova' is ultra-cheerful, happy, active and smiling
      const openaiKey = process.env.OPENAI_API_KEY;
      if (!openaiKey) {
        return NextResponse.json(
          { error: 'OPENAI_API_KEY is not configured in .env.local' },
          { status: 500 }
        );
      }

      const selectedVoice = voiceId || OPENAI_VOICE;
      const openaiRes = await fetch('https://api.openai.com/v1/audio/speech', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${openaiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'tts-1-hd',
          voice: selectedVoice,
          input: normalizedText,
          response_format: 'mp3',
          speed: 1.02, // Rythme naturel et fluide
        }),
      });

      if (!openaiRes.ok) {
        const errText = await openaiRes.text();
        console.error('OpenAI TTS API error:', openaiRes.status, errText);
        return NextResponse.json(
          { error: 'OpenAI TTS generation failed', details: errText },
          { status: openaiRes.status }
        );
      }

      const arr = await openaiRes.arrayBuffer();
      audioBuffer = Buffer.from(arr);
    }

    // Store in cache (limit size to 150 items)
    if (audioCache.size > 150) {
      const firstKey = audioCache.keys().next().value;
      if (firstKey) audioCache.delete(firstKey);
    }
    audioCache.set(cacheKey, { buffer: audioBuffer, contentType });

    return new Response(new Uint8Array(audioBuffer), {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=604800, immutable',
        'X-Cache': 'MISS',
      },
    });
  } catch (error: any) {
    console.error('Hybrid TTS Route Exception:', error);
    return NextResponse.json(
      { error: 'Internal server error in TTS route', message: error?.message },
      { status: 500 }
    );
  }
}
