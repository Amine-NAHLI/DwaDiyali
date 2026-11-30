import { NextRequest, NextResponse } from 'next/server';
import medicamentsData from '@/data/medicaments.json';
import { SupportedLanguage } from '@/types/medication';

interface InteractionResult {
  hasOfficialNotice: boolean;
  severity: 'safe' | 'caution' | 'danger' | 'missing';
  drugId?: string;
  matchedMedId?: string;
  badgeTagFr?: string;
  badgeTagAr?: string;
  badgeTagDarija?: string;
  badgeTagEn?: string;
  nameFr: string;
  nameAr: string;
  nameDarija: string;
  nameEn: string;
  headlineFr: string;
  headlineAr: string;
  headlineDarija: string;
  headlineEn: string;
  detailsFr: string;
  detailsAr: string;
  detailsDarija: string;
  detailsEn: string;
  audioSpeechFr: string;
  audioSpeechAr: string;
  audioSpeechDarija: string;
  audioSpeechEn: string;
}

export async function POST(req: NextRequest) {
  try {
    const { imageBase64, currentMedId, language = 'fr', userName } = await req.json();

    if (!imageBase64) {
      return NextResponse.json({ error: 'Image base64 is required' }, { status: 400 });
    }

    const openaiKey = process.env.OPENAI_API_KEY;
    const cleanUser = (userName || '').trim();

    // 1. Load the COMPLETE official database (medicaments.json) - the SOLE source of leaflets
    const allMeds: any[] = (medicamentsData as any).medicaments || [];

    // Find current active medication in the database
    const currentMed =
      allMeds.find(
        (m) =>
          m.id?.toLowerCase() === (currentMedId || '').toLowerCase() ||
          m.nom_commercial?.toLowerCase() === (currentMedId || '').toLowerCase()
      ) || allMeds[0];

    // Summary of all certified medications in medicaments.json
    const dbCatalog = allMeds.map((m) => ({
      id: m.id,
      nom_commercial: m.nom_commercial,
      dosage: m.dosage,
      forme: m.forme,
      classe: m.classe_pharmaco_therapeutique,
      composition: m.composition,
      interactions: m.interactions_medicamenteuses || [],
      contre_indications: m.contre_indications_strictes || [],
      mises_en_garde: m.mises_en_garde_et_precautions || [],
    }));

    // 2. Instruct the AI with the image AND the full medicaments.json database
    const systemPrompt = `Tu es le médecin pharmacologue en chef de l'application DwaDiyali (دوا ديالي).
Le patient ${cleanUser ? `s'appelle "${cleanUser}"` : 'utilise l\'application'}.
Le patient prend actuellement ce premier médicament :
${JSON.stringify({
  id: currentMed.id,
  nom_commercial: currentMed.nom_commercial,
  dosage: currentMed.dosage,
  classe: currentMed.classe_pharmaco_therapeutique,
  composition: currentMed.composition,
  interactions: currentMed.interactions_medicamenteuses || [],
  contre_indications: currentMed.contre_indications_strictes || [],
})}

Voici la BASE DE DONNÉES OFFICIELLE COMPLÈTE de l'application (medicaments.json). C'est la SEULE source de notices officielles valides :
${JSON.stringify(dbCatalog, null, 2)}

TES MISSIONS STRICTES :
1. Regarde très attentivement l'image de la boîte ou du flacon photographié par le patient.
2. Identifie le médicament sur la photo, puis CHERCHE s'il correspond à l'un des médicaments de la base officielle ci-dessus.

RÈGLE 1 - SI LE MÉDICAMENT PHOTOGRAPHIÉ N'EST PAS DANS LA BASE OFFICIELLE :
Tu dois refuser toute supposition pour protéger la santé du patient et répondre STRICTEMENT avec :
{
  "matchedInDatabase": false,
  "matchedMedId": "unknown",
  "detectedName": "<nom lu sur la boîte>",
  "hasOfficialNotice": false,
  "severity": "missing",
  "headlineFr": "Notice Officielle Introuvable dans la Base DMP",
  "headlineAr": "النشرة الرسمية لهذا الدواء غير متوفرة في القاعدة الرسمية",
  "headlineDarija": "الورقة الرسمية ديال هاد الدوا ما كايناش ف القاعدة",
  "headlineEn": "Official Package Leaflet Not Found in Database",
  "detailsFr": "Je n'ai pas la notice de ce médicament dans ma base officielle. Par précaution et pour votre sécurité, l'application refuse toute supposition et vous demande de consulter votre médecin ou pharmacien avant de les associer.",
  "detailsAr": "لا تتوفر لدي النشرة الرسمية لهذا الدواء في قاعدة البيانات المعتمدة. حرصاً على سلامتك، يمتنع النظام عن أي تخمين ويطلب منك استشارة الطبيب أو الصيدلاني قبل الجمع بينهما.",
  "detailsDarija": "ما عنديش النشرة الرسمية ديال هاد الدوا ف القاعدة ديالي. على قبل سلامتك وصحتك، السيستيم ما كيخمنش، سوّل الطبيب ولا الصيدلاني ديالك قبل ما تخلطهم.",
  "detailsEn": "The official leaflet for this medication is not available in our verified database. For your safety, the system refuses all guesswork. Please consult your physician or pharmacist.",
  "audioSpeechFr": "Je n'ai pas la notice de ce médicament dans ma base officielle. Par précaution pour votre santé, demandez l'avis de votre médecin ou pharmacien.",
  "audioSpeechAr": "لا تتوفر لدي النشرة الرسمية لهذا الدواء في قاعدة البيانات. حرصاً على سلامتك، استشر طبيبك أو الصيدلاني.",
  "audioSpeechDarija": "ما عنديش النشرة الرسمية ديال هاد الدوا ف القاعدة. على قبل سلامتك، سوّل الطبيب ولا الصيدلاني ديالك قبل ما تاخدهم بجوج.",
  "audioSpeechEn": "I do not have the official leaflet for this medicine in my certified database. For your safety, please consult your doctor or pharmacist."
}

RÈGLE 2 - SI LE MÉDICAMENT PHOTOGRAPHIÉ CORRESPOND À UNE ENTRÉE DE LA BASE OFFICIELLE :
(Exemple : la photo de "MAGFIL Plus" correspond à l'entrée "magfil-plus", "DIFAL" à "difal-50mg", "RACIPER" à "raciper-20mg", "IXOR" à "ixor-20mg", "EFFIPRED" à "effipred-20mg") :

RÈGLE D'OR CLINIQUE (ZÉRO HALLUCINATION) :
Tu dois te baser STRICTEMENT ET EXCLUSIVEMENT sur les textes officiels des deux notices fournies ci-dessus. TU NE DOIS RIEN INVENTER DE TA TÊTE NI UTILISER DE PHRASES VAGUES OU GÉNÉRIQUES.

1. COMMENT DÉTERMINER LE DEGRÉ ('severity') :
   - "danger" : si l'une des notices mentionne une contre-indication formelle, une interaction déconseillée, un risque élevé de saignement/ulcère, ou un doublon de la même classe thérapeutique (ex: deux IPP).
   - "caution" : si les notices indiquent que l'association nécessite une vigilance particulière, un espacement horaire (ex: 2 heures pour ne pas perturber l'absorption dans l'estomac), ou une surveillance des effets secondaires (ex: sodium, muqueuses).
   - "safe" : si les notices confirment la compatibilité totale et l'absence d'interaction néfaste.

2. COMMENT RÉDIGER LE CONTENU (badgeTag, headline, details, audioSpeech) :
   - Basé à 100% sur les notices : cite les molécules officielles, le mécanisme exact mentionné dans les notices (ex: protection de la muqueuse gastrique, absorption, horaires pendant les repas).
   - badgeTag : court label de 2 à 4 mots décrivant le statut exact selon les notices (ex: "DANGER VITAL • ÉVITER", "VIGILANCE • PRÉCAUTION D'EMPLOI", "VIGILANCE • DÉCALAGE 2H", "ASSOCIATION SÉCURISÉE").
   - Donne la conduite thérapeutique concrète dictée par les notices (ex: prendre au cours du repas, espacer les prises, surveiller les signes d'irritation).
   - Exprime-toi clairement en 4 langues : Français, Arabe standard, Darija marocaine authentique (en alphabet arabe chaleureux et naturel, sans chiffres arabizi), et Anglais.

3. Réponds STRICTEMENT au format JSON suivant :
{
  "matchedInDatabase": true,
  "matchedMedId": "<id exact dans la base, ex: effipred-20mg, magfil-plus, etc.>",
  "detectedName": "<nom_commercial officiel dans la base>",
  "hasOfficialNotice": true,
  "severity": "safe" | "caution" | "danger",
  "badgeTagFr": "...",
  "badgeTagAr": "...",
  "badgeTagDarija": "...",
  "badgeTagEn": "...",
  "headlineFr": "...",
  "headlineAr": "...",
  "headlineDarija": "...",
  "headlineEn": "...",
  "detailsFr": "...",
  "detailsAr": "...",
  "detailsDarija": "...",
  "detailsEn": "...",
  "audioSpeechFr": "...",
  "audioSpeechAr": "...",
  "audioSpeechDarija": "...",
  "audioSpeechEn": "..."
}`;

    let parsedResult: any = null;

    if (openaiKey) {
      const visionRes = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${openaiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: systemPrompt,
            },
            {
              role: 'user',
              content: [
                {
                  type: 'text',
                  text: 'Voici la photo du médicament prise par le patient. Identifie-le et vérifie s\'il est dans la base officielle medicaments.json.',
                },
                {
                  type: 'image_url',
                  image_url: {
                    url: imageBase64.startsWith('data:')
                      ? imageBase64
                      : `data:image/jpeg;base64,${imageBase64}`,
                  },
                },
              ],
            },
          ],
          response_format: { type: 'json_object' },
          temperature: 0.1,
        }),
      });

      if (visionRes.ok) {
        const vData = await visionRes.json();
        parsedResult = JSON.parse(vData.choices?.[0]?.message?.content || '{}');
      } else {
        const errText = await visionRes.text();
        console.error('Vision API error:', errText);
      }
    }

    // Fallback if API fails
    if (!parsedResult) {
      return NextResponse.json(
        { error: 'Analyse d\'interaction indisponible' },
        { status: 500 }
      );
    }

    const matchedId = parsedResult.matchedMedId || 'unknown';
    const finalName = parsedResult.detectedName || 'Médicament';

    const interaction: InteractionResult = {
      hasOfficialNotice: Boolean(parsedResult.hasOfficialNotice),
      severity: parsedResult.severity || 'missing',
      drugId: matchedId,
      matchedMedId: matchedId,
      badgeTagFr: parsedResult.badgeTagFr,
      badgeTagAr: parsedResult.badgeTagAr,
      badgeTagDarija: parsedResult.badgeTagDarija,
      badgeTagEn: parsedResult.badgeTagEn,
      nameFr: finalName,
      nameAr: finalName,
      nameDarija: finalName,
      nameEn: finalName,
      headlineFr: parsedResult.headlineFr || '',
      headlineAr: parsedResult.headlineAr || '',
      headlineDarija: parsedResult.headlineDarija || '',
      headlineEn: parsedResult.headlineEn || '',
      detailsFr: parsedResult.detailsFr || '',
      detailsAr: parsedResult.detailsAr || '',
      detailsDarija: parsedResult.detailsDarija || '',
      detailsEn: parsedResult.detailsEn || '',
      audioSpeechFr: parsedResult.audioSpeechFr || '',
      audioSpeechAr: parsedResult.audioSpeechAr || '',
      audioSpeechDarija: parsedResult.audioSpeechDarija || '',
      audioSpeechEn: parsedResult.audioSpeechEn || '',
    };

    return NextResponse.json({
      success: true,
      detectedName: finalName,
      matchedInDatabase: Boolean(parsedResult.matchedInDatabase),
      interaction,
    });
  } catch (error: any) {
    console.error('Radar interaction route exception:', error);
    return NextResponse.json(
      { error: 'Internal server error in radar interaction', message: error?.message },
      { status: 500 }
    );
  }
}
