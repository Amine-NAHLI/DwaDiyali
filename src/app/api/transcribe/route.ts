import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as Blob | null;
    const language = (formData.get('language') as string) || 'fr';

    if (!file) {
      return NextResponse.json({ error: 'No audio file provided' }, { status: 400 });
    }

    const openaiKey = process.env.OPENAI_API_KEY;

    if (!openaiKey) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured for audio transcription' },
        { status: 500 }
      );
    }

    // Call OpenAI Whisper-1 transcription API
    const ext = (file.type || '').includes('mp4') ? 'recording.mp4' : 'recording.webm';
    const whisperFormData = new FormData();
    whisperFormData.append('file', file, ext);
    whisperFormData.append('model', 'whisper-1');
    
    // Hint Whisper for Moroccan Darija / Arabic / French
    if (language === 'darija' || language === 'ar') {
      whisperFormData.append('language', 'ar');
      whisperFormData.append('prompt', 'سؤال طبي عن دواء واستشارة صيدلانية بالدارجة المغربية أو العربية.');
    } else if (language === 'fr') {
      whisperFormData.append('language', 'fr');
      whisperFormData.append('prompt', 'Question médicale d\'un patient concernant un médicament.');
    } else if (language === 'en') {
      whisperFormData.append('language', 'en');
    }

    const whisperRes = await fetch('https://api.openai.com/v1/audio/transcriptions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${openaiKey}`,
      },
      body: whisperFormData,
    });

    if (!whisperRes.ok) {
      const errText = await whisperRes.text();
      console.error('Whisper API error:', whisperRes.status, errText);
      return NextResponse.json({ error: 'Transcription failed', details: errText }, { status: 500 });
    }

    const data = await whisperRes.json();
    return NextResponse.json({
      success: true,
      text: data.text || '',
    });
  } catch (error: any) {
    console.error('Transcribe route exception:', error);
    return NextResponse.json(
      { error: 'Internal server error in transcribe', message: error?.message },
      { status: 500 }
    );
  }
}
