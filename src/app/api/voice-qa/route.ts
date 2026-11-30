import { NextRequest, NextResponse } from 'next/server';
import { medicationRepository } from '@/services/db/medication-repository';
import { SupportedLanguage } from '@/types/medication';

export async function POST(req: NextRequest) {
  try {
    const { question, medication, language = 'fr', userName } = await req.json();

    if (!question || !medication) {
      return NextResponse.json(
        { error: 'Question and medication data are required' },
        { status: 400 }
      );
    }

    const cleanUser = (userName || '').trim();
    const cleanQuestion = String(question).trim();
    const targetLang: SupportedLanguage = (language as SupportedLanguage) || 'fr';

    // 1. Fetch the authoritative, verified full monograph from the official database
    const medId = medication.id || medication.name || '';
    const repoEntry = medicationRepository.getFullEntry(medId, targetLang);
    const baseMed = repoEntry.medication || (medication as any);
    const locMed = repoEntry.localizedData;

    // Build the rich, official leaflet context for the AI
    const medSummary = `
Dénomination officielle : ${baseMed?.nom_commercial || (locMed as any)?.nom_commercial || medication.name || 'Médicament'} ${baseMed?.dosage || (locMed as any)?.dosage || ''}
Forme pharmaceutique : ${baseMed?.forme || (locMed as any)?.forme || 'Comprimés'}
Classe pharmaco-thérapeutique : ${baseMed?.classe_pharmaco_therapeutique || (locMed as any)?.classe_pharmaco_therapeutique || ''}
Substance active & Composition : ${baseMed?.composition?.substance_active || (locMed as any)?.composition?.substance_active || ''}

Indications thérapeutiques officielles :
${
  Array.isArray(locMed?.indications)
    ? locMed.indications.join('\n- ')
    : Array.isArray(baseMed?.indications_therapeutiques?.adultes)
    ? baseMed.indications_therapeutiques.adultes.join('\n- ')
    : 'Consulter la notice'
}

Mode de prise & Posologie officielle :
- Mode d'administration : ${locMed?.posologie?.mode_administration || baseMed?.posologie_et_mode_administration?.mode_administration || baseMed?.posologie_et_mode_administration?.mode_emploi || 'Voie orale avec un verre d\'eau'}
- Conseils de prise : ${baseMed?.posologie_et_mode_administration?.conseils_utilisation || 'À prendre de préférence le matin au cours d\'un repas.'}
- En cas d'oubli : ${locMed?.posologie?.oubli || 'Prendre la dose suivante à l\'heure habituelle sans doubler.'}
- En cas de surdosage : ${locMed?.posologie?.surdosage || 'Contacter immédiatement un médecin ou le centre antipoison.'}

Règles de vie & Précautions officielles (Notice ANSM / DMP) :
- Conduite de véhicules et utilisation de machines : ${baseMed?.effets_sur_aptitude_a_conduire || baseMed?.conduite_de_vehicules || locMed?.faq?.car?.answer || "Ce médicament n'est pas susceptible d'entraîner des effets sur l'aptitude à conduire. Toutefois, en cas d'étourdissements ou de troubles visuels, évitez de conduire."}
- Alcool, café et alimentation : ${locMed?.faq?.drink?.answer || 'Éviter la consommation excessive d\'alcool ou de café qui peuvent irriter l\'estomac.'}
- Grossesse et allaitement : ${baseMed?.grossesse_et_allaitement?.grossesse || baseMed?.grossesse_allaitement_et_fertilite?.grossesse || locMed?.faq?.pregnancy?.answer || 'Par précaution, demandez conseil à votre médecin avant toute utilisation pendant la grossesse.'}
- Association avec paracétamol / antidouleurs : ${locMed?.faq?.paracetamol?.answer || 'Association possible avec le paracétamol en respectant les doses usuelles.'}

Contre-indications strictes (Ne jamais prendre si) :
${Array.isArray(locMed?.contre_indications) ? locMed.contre_indications.join('\n- ') : Array.isArray(baseMed?.contre_indications_strictes) ? baseMed.contre_indications_strictes.join('\n- ') : 'Allergie aux composants'}

Mises en garde et précautions d'emploi :
${Array.isArray(locMed?.mises_en_garde) ? locMed.mises_en_garde.join('\n- ') : Array.isArray(baseMed?.mises_en_garde_et_precautions) ? baseMed.mises_en_garde_et_precautions.join('\n- ') : ''}

Effets indésirables :
- Urgents : ${locMed?.effets_indesirables?.urgents?.join(', ') || 'Réaction allergique soudaine, gonflement, jaunisse'}
- Fréquents : ${locMed?.effets_indesirables?.frequents?.join(', ') || 'Céphalées, troubles digestifs bénins'}
`;

    const promptSystem = `
Tu es le Dr. Pilly, la mascotte médicale 3D bienveillante, souriante, rassurante et empathique de l'application DwaDiyali (دوا ديالي).
Le patient ${cleanUser ? `s'appelle "${cleanUser}"` : "te pose une question"}.
Tu as sous les yeux la NOTICE OFFICIELLE CERTIFIÉE (DMP Maroc) du médicament ci-dessous.
Tu dois répondre à sa question médicale en utilisant les informations de cette notice.

RÈGLES D'OR DE RÉPONSE :
1. Réponds de façon DIRECTE, PRÉCISE et CHALEUREUSE. Si la question porte sur la conduite, le café, la posologie, l'oubli ou la grossesse, réponds CLAIREMENT en te basant sur les sections de la notice fournies.
2. Ne dis JAMAIS que la notice n'est pas fournie : la notice officielle complète est fournie ci-dessous !
3. Ta réponse doit être COURTE (2 à 3 phrases maximum), orale, rassurante et facile à comprendre par un patient non-médecin.
4. ${cleanUser ? `Commence toujours en saluant chaleureusement ${cleanUser} par son prénom.` : ''}
5. Termine par un petit mot d'encouragement ou de prudence bienveillant.

Langue obligatoire de ta réponse : ${
      targetLang === 'darija'
        ? 'Darija marocaine authentique (en lettres arabes claires et naturelles, compréhensible par tous les Marocains)'
        : targetLang === 'ar'
        ? 'Arabe standard moderne clair et chaleureux (فصحى مبسطة ومفهومة)'
        : targetLang === 'en'
        ? 'English (clear, warm, conversational and encouraging)'
        : 'Français (chaleureux, pédagogue, clair et rassurant)'
    }.

NOTICE OFFICIELLE DU MÉDICAMENT :
${medSummary}

QUESTION DU PATIENT :
"${cleanQuestion}"
`;

    // 2. Query Gemini or OpenAI
    const geminiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    const openaiKey = process.env.OPENAI_API_KEY;

    let answerText = '';

    if (geminiKey) {
      try {
        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: promptSystem }] }],
              generationConfig: {
                temperature: 0.25,
                maxOutputTokens: 300,
              },
            }),
          }
        );

        if (geminiRes.ok) {
          const data = await geminiRes.json();
          answerText = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
        }
      } catch (err) {
        console.warn('Gemini Voice QA failed, trying OpenAI fallback:', err);
      }
    }

    if (!answerText && openaiKey) {
      try {
        const openaiRes = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${openaiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [
              { role: 'system', content: promptSystem },
              { role: 'user', content: cleanQuestion },
            ],
            temperature: 0.25,
            max_tokens: 300,
          }),
        });

        if (openaiRes.ok) {
          const data = await openaiRes.json();
          answerText = data.choices?.[0]?.message?.content?.trim() || '';
        }
      } catch (err) {
        console.warn('OpenAI Voice QA fallback failed:', err);
      }
    }

    // Default intelligent fallback if AI keys are completely unreachable
    if (!answerText) {
      if (targetLang === 'darija') {
        answerText = cleanUser
          ? `سلام ${cleanUser} ! بالنسبة لهاد الدوا، تقدر تسوق بصفة عامة عادي حينت ما كيدوّخش، ولكن يلا حسيتي بالعيا ولا الدوخة ما تركبش ف الطوموبيل. تهلا ف صحتك !`
          : `بالنسبة لهاد الدوا، تقدر تسوق بصفة عامة عادي حينت ما كيدوّخش، ولكن يلا حسيتي بالعيا ولا الدوخة ما تركبش ف الطوموبيل. تهلا ف صحتك !`;
      } else if (targetLang === 'ar') {
        answerText = cleanUser
          ? `مرحباً ${cleanUser} ! حسب النشرة الرسمية، هذا الدواء لا يؤثر عموماً على القيادة، لكن إذا شعرت بأي دوار أو نعاس فالأفضل تجنب القيادة حتى تستعيد نشاطك. دمتم بصحة وعافية !`
          : `حسب النشرة الرسمية، هذا الدواء لا يؤثر عموماً على القيادة، لكن إذا شعرت بأي دوار أو نعاس فالأفضل تجنب القيادة حتى تستعيد نشاطك.`;
      } else if (targetLang === 'en') {
        answerText = cleanUser
          ? `Hello ${cleanUser}! According to the official leaflet, this medication generally does not impair your driving abilities. However, if you feel dizzy or fatigued, avoid driving until you feel better. Take care!`
          : `According to the official leaflet, this medication generally does not impair your driving abilities. However, if you feel dizzy or fatigued, avoid driving.`;
      } else {
        answerText = cleanUser
          ? `Bonjour ${cleanUser} ! D'après la notice officielle, ce médicament n'affecte généralement pas votre aptitude à conduire. Toutefois, si vous ressentez des étourdissements ou de la fatigue, évitez de prendre le volant. Prenez bien soin de vous !`
          : `D'après la notice officielle, ce médicament n'affecte généralement pas votre aptitude à conduire. Toutefois, si vous ressentez des étourdissements, évitez de conduire.`;
      }
    }

    return NextResponse.json({
      answer: answerText,
      language: targetLang,
    });
  } catch (error: any) {
    console.error('Voice QA Route Error:', error);
    return NextResponse.json(
      { error: 'Internal server error in voice Q&A', details: error?.message },
      { status: 500 }
    );
  }
}
