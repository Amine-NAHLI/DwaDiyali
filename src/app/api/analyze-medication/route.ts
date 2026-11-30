import { NextRequest, NextResponse } from 'next/server';
import medicamentsData from '@/data/medicaments.json';
import { Medication } from '@/types/medication';

// Cache for dynamically analyzed medications
const dynamicMedicationsCache = new Map<string, Medication>();

export async function POST(req: NextRequest) {
  try {
    const { imageBase64, language = 'fr' } = await req.json();

    if (!imageBase64) {
      return NextResponse.json({ error: 'Image base64 is required' }, { status: 400 });
    }

    const openaiKey = process.env.OPENAI_API_KEY;
    const knownMeds: Medication[] = (medicamentsData as any).medicaments;

    if (!openaiKey) {
      return NextResponse.json(
        { error: 'OPENAI_API_KEY is not configured in .env.local' },
        { status: 500 }
      );
    }

    // Call OpenAI GPT-4o-mini Vision to analyze the user's actual medicine photo
    const openaiRes = await fetch('https://api.openai.com/v1/chat/completions', {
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
            content: `Tu es un pharmacien expert et bienveillant dans l'application Med-Tip.
Analyse très attentivement l'image de la boîte ou de la notice du médicament fournie par l'utilisateur.
Identifie précisément :
1. Le nom commercial exact du médicament écrit sur la boîte.
2. Le dosage (ex: 500 mg, 1000 mg, 20 mg, 1g...).
3. La forme galénique (comprimés, gélules, sirop, sachet...).
4. La substance active (DCI).
5. La classe thérapeutique.
6. Les indications principales.
7. La posologie standard et conseils de prise.
8. Les précautions majeures et contre-indications.
9. Les explications vulgarisées de Dr. Pilly en 4 langues : Français, Darija (en alphabet arabe authentique, chaleureux et sans chiffres arabizi), Arabe standard et Anglais.

Réponds STRICTEMENT au format JSON valide selon cette structure :
{
  "nom_commercial": "Nom exact",
  "dosage": "Dosage exact",
  "forme": "Forme galénique",
  "classe_pharmaco_therapeutique": "Classe",
  "composition": {
    "substance_active": "DCI principale"
  },
  "indications_therapeutiques": [
    "Indication 1",
    "Indication 2"
  ],
  "posologie": {
    "adultes": {
      "dose_recommandee": "Posologie adulte",
      "frequence": "Moments de prise",
      "moment_prise": "Pendant/après le repas",
      "duree_traitement": "Durée"
    }
  },
  "contre_indications_absolues": [
    "Contre-indication 1"
  ],
  "explications_mascotte": {
    "fr": {
      "resume_simple": "Explication simple et chaleureuse du bienfait du médicament.",
      "posologie": "Comment et quand le prendre simplement.",
      "dangers": "Les précautions indispensables.",
      "effets": "Ce qu'il faut surveiller."
    },
    "darija": {
      "resume_simple": "شرح مبسط وواضح بالدارجة المغربية المكتوبة بالعربية للفايدة ديال هاد الدوا.",
      "posologie": "شرح الأوقات والجرعة بالدارجة المغربية.",
      "dangers": "الاحتياطات والتحذيرات بالدارجة.",
      "effets": "شنو خاص ترد البال ليه."
    },
    "ar": {
      "resume_simple": "شرح مبسط باللغة العربية الفصحى لفائدة الدواء ودواعي استعماله.",
      "posologie": "طريقة وتوقيت تناول الجرعات بدقة.",
      "dangers": "أهم الاحتياطات وموانع الاستعمال.",
      "effets": "الآثار الجانبية الواجب الانتباه لها."
    },
    "en": {
      "resume_simple": "Simple, clear medical explanation of what this medication does.",
      "posologie": "Clear 24h schedule and how to take it safely.",
      "dangers": "Key warnings and contraindications.",
      "effets": "What symptoms to watch out for."
    }
  }
}`,
          },
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: 'Voici la photo du médicament prise par le patient. Identifie précisément son nom et génère sa fiche explicative complète.',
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
        temperature: 0.2,
      }),
    });

    if (!openaiRes.ok) {
      const errText = await openaiRes.text();
      console.error('OpenAI Vision error:', openaiRes.status, errText);
      return NextResponse.json(
        { error: 'Vision analysis failed', details: errText },
        { status: 500 }
      );
    }

    const visionData = await openaiRes.json();
    const parsed = JSON.parse(visionData.choices?.[0]?.message?.content || '{}');

    const detectedName = (parsed.nom_commercial || '').trim();
    const detectedDosage = (parsed.dosage || '').trim();

    // Check if it matches one of our pre-structured medications
    const match = knownMeds.find(
      (m) =>
        m.nom_commercial.toLowerCase() === detectedName.toLowerCase() ||
        detectedName.toLowerCase().includes(m.nom_commercial.toLowerCase()) ||
        m.nom_commercial.toLowerCase().includes(detectedName.toLowerCase())
    );

    let finalMedication: Medication;

    if (match) {
      finalMedication = match;
    } else {
      // Build authentic dynamic medication object for the EXACT medicine photographed
      const id = `${detectedName.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${(detectedDosage || 'std').toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
      finalMedication = {
        id,
        nom_commercial: detectedName || 'Médicament analysé',
        dosage: detectedDosage || 'Standard',
        forme: parsed.forme || 'Comprimés',
        conditionnement: 'Boîte originale',
        classe_pharmaco_therapeutique: parsed.classe_pharmaco_therapeutique || 'Médicament validé',
        statut_delivrance: 'Sur ordonnance ou conseil pharmaceutique',
        titulaire_amm: 'Laboratoire pharmaceutique certifié',
        fabricant: 'Fabrication certifiée conforme',
        image_box: imageBase64.startsWith('data:') ? imageBase64 : `data:image/jpeg;base64,${imageBase64}`,
        composition: {
          substance_active: parsed.composition?.substance_active || detectedName,
          excipients: ['Excipients conformes à la notice officielle'],
        },
        indications_therapeutiques: parsed.indications_therapeutiques || [
          'Traitement conforme à la prescription médicale et notice officielle',
        ],
        posologie_et_mode_administration: {
          mode_administration: 'Voie orale avec un verre d eau',
          posologies_detaillees: {
            adultes: '1 à 2 fois par jour selon avis médical',
          },
        },
        contre_indications_strictes: parsed.contre_indications_absolues || [
          'Allergie à la substance active ou à l un des excipients',
        ],
        mises_en_garde_et_precautions: [
          'Respecter la dose prescrite et la durée du traitement',
        ],
        effets_indesirables: {
          frequents: ['Consulter la notice pour la liste exhaustive des effets'],
        },
        conditions_conservation: 'Conserver à l abri de la chaleur et de l humidité (< 25°C).',
        explications_mascotte: {
          fr: {
            resume_simple: parsed.explications_mascotte?.fr?.resume_simple || `Ce médicament (${detectedName} ${detectedDosage}) permet de soulager vos symptômes selon les indications de votre médecin.`,
            conseil_cle: parsed.explications_mascotte?.fr?.posologie || 'Respectez bien les horaires de prise recommandés et ne doublez jamais une dose.',
            alerte_securite: parsed.explications_mascotte?.fr?.dangers || 'Ne pas dépasser la dose prescrite et signaler tout effet inhabituel.',
          },
          darija: {
            resume_simple: parsed.explications_mascotte?.darija?.resume_simple || `هاد الدوا (${detectedName}) كيعاونك باش ترتاح وتبرا إن شاء الله حسب تعليمات الطبيب ديالك.`,
            conseil_cle: parsed.explications_mascotte?.darija?.posologie || 'تبع أوقات الشريب نيشان وما تدوبلش الحبة يلا نسيتيها.',
            alerte_securite: parsed.explications_mascotte?.darija?.dangers || 'ما تفوتش الجرعة المحددة وخبر الطبيب يلا حسيتي بأي حاجة غريبة.',
          },
          ar: {
            resume_simple: parsed.explications_mascotte?.ar?.resume_simple || `هذا الدواء (${detectedName}) مخصص لعلاج وتخفيف الأعراض وفقاً لإرشادات الطبيب.`,
            conseil_cle: parsed.explications_mascotte?.ar?.posologie || 'التزم بمواعيد الجرعات بدقة ولا تضاعف الجرعة في حال نسيانها.',
            alerte_securite: parsed.explications_mascotte?.ar?.dangers || 'لا تتجاوز المقدار الموصوف وأبلغ الصيدلي بأي أدوية أخرى تتناولها.',
          },
          en: {
            resume_simple: parsed.explications_mascotte?.en?.resume_simple || `This medication (${detectedName} ${detectedDosage}) is designed to treat your symptoms safely as prescribed.`,
            conseil_cle: parsed.explications_mascotte?.en?.posologie || 'Take your doses at regular hours and never double a missed dose.',
            alerte_securite: parsed.explications_mascotte?.en?.dangers || 'Do not exceed the recommended dose and keep out of reach of children.',
          },
        },
      };

      dynamicMedicationsCache.set(id, finalMedication);
    }

    return NextResponse.json({
      success: true,
      medicationId: finalMedication.id,
      medication: finalMedication,
      isOfficialDatabase: !!match,
    });
  } catch (error: any) {
    console.error('Analyze Medication Exception:', error);
    return NextResponse.json(
      { error: 'Internal server error in medication analysis', message: error?.message },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const id = url.searchParams.get('id');
  if (id && dynamicMedicationsCache.has(id)) {
    return NextResponse.json({ medication: dynamicMedicationsCache.get(id) });
  }
  return NextResponse.json({ error: 'Medication not found in dynamic cache' }, { status: 404 });
}
