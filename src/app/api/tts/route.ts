import { NextRequest, NextResponse } from 'next/server';

// Server-side in-memory cache to save API quotas and provide instant 0ms playback
const audioCache = new Map<string, { buffer: Buffer; contentType: string }>();

// Darija & Arabic dedicated model (ElevenLabs Charlie - validated for Arabic phonetics & Moroccan Darija)
const ELEVENLABS_VOICE_ID = 'IKne3meq5aSn9XLyUdCD';

// ChatGPT official voice for French and English:
// 'nova' is cheerful, active, smiling and energetic (matches the Maple voice style in the ChatGPT app)
const OPENAI_VOICE = 'nova';

// Algorithmic number-to-words converter for Arabic/Darija voice synthesis
function numberToArabicWords(num: number, isDarija: boolean = true): string {
  if (num === 0) return isDarija ? 'زيرو' : 'صفر';
  if (num === 1) return isDarija ? 'واحد' : 'واحد';
  if (num === 2) return isDarija ? 'جوج' : 'اثنان';

  const onesDarija = ['', 'واحد', 'جوج', 'تلاتة', 'ربعة', 'خمسة', 'ستة', 'سبعة', 'تمنية', 'تسعود'];
  const onesAr = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة'];
  const tensDarija = ['', 'عشرة', 'عشرين', 'تلاتين', 'ربعين', 'خمسين', 'ستين', 'سبعين', 'تمانين', 'تسعين'];
  const tensAr = ['', 'عشرة', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
  const hundreds = ['', 'مية', 'ميتين', 'تلت مية', 'ربع مية', 'خمس مية', 'ست مية', 'سبع مية', 'تمن مية', 'تسع مية'];
  const hundredsAr = ['', 'مئة', 'مئتان', 'ثلاثمائة', 'أربعمائة', 'خمسمائة', 'ستمائة', 'سبعمائة', 'ثمانمائة', 'تسعمائة'];

  const ones = isDarija ? onesDarija : onesAr;
  const tens = isDarija ? tensDarija : tensAr;
  const hList = isDarija ? hundreds : hundredsAr;

  if (num <= 9) return ones[num];
  if (num === 10) return tens[1];
  if (num === 11) return isDarija ? 'حداش' : 'أحد عشر';
  if (num === 12) return isDarija ? 'طناش' : 'اثنا عشر';
  if (num >= 13 && num <= 19) {
    const o = num % 10;
    return isDarija ? `${ones[o]}طاش` : `${ones[o]}ة عشر`;
  }
  if (num >= 20 && num <= 99) {
    const o = num % 10;
    const t = Math.floor(num / 10);
    return o === 0 ? tens[t] : `${ones[o]} و${tens[t]}`;
  }
  if (num >= 100 && num <= 999) {
    const h = Math.floor(num / 100);
    const rem = num % 100;
    return rem === 0 ? hList[h] : `${hList[h]} و${numberToArabicWords(rem, isDarija)}`;
  }
  if (num >= 1000 && num < 2000) {
    const rem = num % 1000;
    return rem === 0 ? (isDarija ? 'ألف' : 'ألف') : `ألف و${numberToArabicWords(rem, isDarija)}`;
  }
  return String(num);
}

function normalizeSpeechText(rawText: string, language: string): string {
  let text = rawText.trim();

  if (language === 'darija' || language === 'ar') {
    const isDarija = language === 'darija';

    // 1. Core medical acronyms into natural Arabic
    text = text.replace(/\bRGO\b/gi, 'ارتجاع المريء');
    text = text.replace(/\bAINS\b/gi, 'مضادات الالتهاب');
    text = text.replace(/\bIPP\b/gi, 'مضادات الحموضة');
    text = text.replace(/\bVIH\b/gi, 'فيروس نقص المناعة');
    text = text.replace(/\bSAMU\b/gi, 'الإسعاف الطبي');

    // 2. Dynamic conversion of any dosage number (e.g. 500 mg, 20 mg, 875 mg, 1g...)
    text = text.replace(/\b(\d+)\s*(mg|ملغ|ميليغرام)\b/gi, (_, n) => {
      return `${numberToArabicWords(parseInt(n, 10), isDarija)} ميليغرام`;
    });

    text = text.replace(/\b(\d+)\s*(g|غرام)\b/gi, (_, n) => {
      const val = parseInt(n, 10);
      return val === 1 ? 'غرام واحد' : val === 2 ? (isDarija ? 'جوج غرام' : 'غرامان') : `${numberToArabicWords(val, isDarija)} غرام`;
    });

    text = text.replace(/\b(\d+)\s*(ml|ميليلتر)\b/gi, (_, n) => {
      return `${numberToArabicWords(parseInt(n, 10), isDarija)} ميليلتر`;
    });

    text = text.replace(/\b(\d+)\s*(h|ساعة)\b/gi, (_, n) => {
      const val = parseInt(n, 10);
      return `${numberToArabicWords(val, isDarija)} ساعة`;
    });

    text = text.replace(/\b141\b/g, isDarija ? 'مية وواحد وأربعين' : 'مئة وواحد وأربعين');
    text = text.replace(/\b112\b/g, isDarija ? 'مية واطناش' : 'مئة واثنا عشر');
    text = text.replace(/\b15\b/g, isDarija ? 'خمسطاش' : 'خمسة عشر');

    // 3. Brand names transliteration to avoid spelling out English letters
    const brandMap: Record<string, string> = {
      dwadiyali: 'دوا ديالي',
      'dwa diyali': 'دوا ديالي',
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

    // Popular Moroccan & Arabic names transliteration for native phonetics in Darija / Arabic
    const nameMap: Record<string, string> = {
      amine: 'أمين',
      amin: 'أمين',
      sarah: 'سارة',
      sara: 'سارة',
      mehdi: 'مهدي',
      mohamed: 'محمد',
      mohammed: 'محمد',
      ahmed: 'أحمد',
      youssef: 'يوسف',
      yassine: 'ياسين',
      yassin: 'ياسين',
      karim: 'كريم',
      ali: 'علي',
      omar: 'عمر',
      hamza: 'حمزة',
      anas: 'أنس',
      adam: 'آدم',
      ayoub: 'أيوب',
      soufiane: 'سفيان',
      bilal: 'بلال',
      salma: 'سلمى',
      fatima: 'فاطمة',
      khadija: 'خديجة',
      meriem: 'مريم',
      meryem: 'مريم',
      imane: 'إيمان',
      iman: 'إيمان',
      hajar: 'هاجر',
      chaimae: 'شيماء',
      chaymae: 'شيماء',
      chaima: 'شيماء',
      zineb: 'زينب',
      asmae: 'أسماء',
      asma: 'أسماء',
      nour: 'نور',
      leila: 'ليلى',
      layla: 'ليلى',
      hassan: 'حسن',
      houssam: 'حسام',
      nabil: 'نبيل',
      tarik: 'طارق',
      tariq: 'طارق',
      said: 'سعيد',
      rachid: 'رشيد',
      mourad: 'مراد',
      walid: 'وليد',
      zakaria: 'زكرياء',
      othmane: 'عثمان',
      driss: 'إدريس',
      idriss: 'إدريس',
      badr: 'بدر',
      samir: 'سمير',
    };

    for (const [latinName, arabicName] of Object.entries(nameMap)) {
      const reg = new RegExp(`\\b${latinName}\\b`, 'gi');
      text = text.replace(reg, arabicName);
    }

    // 4. Remove Latin parentheses like (RACIPER), (DIFAL), (EFFIPRED)
    text = text.replace(/\([A-Za-z0-9\s-]+\)/g, '');

    // Replace any remaining `ملغ` with `ميليغرام`
    text = text.replace(/ملغ/g, 'ميليغرام');

    // 5. Convert English punctuation into natural Arabic punctuation for smooth pauses
    text = text.replace(/,/g, '،');
    text = text.replace(/\?/g, '؟');
    text = text.replace(/;/g, '؛');
    text = text.replace(/[:]/g, ' : ');

    // 6. Clean up stray parentheses and extra whitespace (keep valid Latin names for ElevenLabs multilingual)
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

    let audioBuffer: Buffer = Buffer.alloc(0);
    const contentType = 'audio/mpeg';

    // 2. DARIJA & ARABE -> ElevenLabs Charlie with extra "Happy / Smiling" settings (with seamless OpenAI fallback)
    if (isArabicOrDarija) {
      let elevenSuccess = false;
      const elevenKey = process.env.ELEVENLABS_API_KEY;

      if (elevenKey) {
        try {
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
                  stability: 0.38,
                  similarity_boost: 0.85,
                  style: 0.35,
                  use_speaker_boost: true,
                },
              }),
            }
          );

          if (elevenRes.ok) {
            const arr = await elevenRes.arrayBuffer();
            audioBuffer = Buffer.from(arr);
            elevenSuccess = true;
          } else {
            const errText = await elevenRes.text();
            console.warn('ElevenLabs unavailable or quota reached for Darija/Arabic, switching to OpenAI HD TTS:', elevenRes.status, errText);
          }
        } catch (err) {
          console.warn('ElevenLabs network exception, switching to OpenAI HD TTS:', err);
        }
      }

      // If ElevenLabs was not available or failed, seamlessly generate with OpenAI HD TTS (voice: onyx/nova)
      if (!elevenSuccess) {
        const openaiKey = process.env.OPENAI_API_KEY;
        if (!openaiKey) {
          return NextResponse.json(
            { error: 'Neither ElevenLabs nor OpenAI TTS API key is available' },
            { status: 500 }
          );
        }

        const openaiRes = await fetch('https://api.openai.com/v1/audio/speech', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${openaiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'tts-1-hd',
            voice: 'onyx', // Onyx provides natural, warm Arabic and Darija phonetics
            input: normalizedText,
            response_format: 'mp3',
            speed: 1.0,
          }),
        });

        if (!openaiRes.ok) {
          const errText = await openaiRes.text();
          console.error('OpenAI TTS fallback failed:', openaiRes.status, errText);
          return NextResponse.json(
            { error: 'TTS generation failed', details: errText },
            { status: openaiRes.status }
          );
        }

        const arr = await openaiRes.arrayBuffer();
        audioBuffer = Buffer.from(arr);
      }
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
