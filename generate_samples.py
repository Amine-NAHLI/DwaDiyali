import os
import json
import urllib.request
import urllib.error

API_KEY = "sk_f99de9dbbd261fe0634cf16bf6fbbb66daf870a9044f084e"
OUTPUT_DIR = r"D:\med-tip\audio-samples"
os.makedirs(OUTPUT_DIR, exist_ok=True)

# Candidate lively, cheerful, happy voices (matching ChatGPT's Maple & Juniper vibe)
VOICES = [
    {
        "id": "pFZP5JQG7iQjIQuC4Bku",
        "name": "Lily",
        "desc": "Petillante_Souriante_Style_Maple",
        "gender": "Femme"
    },
    {
        "id": "cgSgspJ2msm6clMCkdW9",
        "name": "Jessica",
        "desc": "Joyeuse_Expressive_Active",
        "gender": "Femme"
    },
    {
        "id": "N2lVS1w4EtoT3dr4eOWO",
        "name": "Callum",
        "desc": "Jeune_Dynamique_Chaleureux",
        "gender": "Homme"
    },
    {
        "id": "IKne3meq5aSn9XLyUdCD",
        "name": "Charlie",
        "desc": "Amical_Naturel_Positif",
        "gender": "Homme"
    },
    {
        "id": "Xb7hH8MSUJpSbSDYk0k2",
        "name": "Alice",
        "desc": "Confiante_Claire_Rayonnante",
        "gender": "Femme"
    }
]

# Texts with enthusiastic, happy, smiling human intonation
TEXTS = [
    (
        "FR",
        "Bonjour ! Ravi de faire votre connaissance ! Je suis Dr. Pilly, votre guide médical super content de vous aider. On commence ?"
    ),
    (
        "Darija",
        "Salam ! Marhba bik ! Ana Dr. Pilly, far7an bzzef hit ghadi n-3awnk f d-dwa dyalek. Yallah n-bdaw !"
    )
]

def generate_voice_sample(voice_id, voice_name, desc, lang, text, index):
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}?output_format=mp3_44100_128"
    
    # Highly expressive, happy, active settings (like Maple in ChatGPT)
    payload = {
        "text": text,
        "model_id": "eleven_multilingual_v2",
        "voice_settings": {
            "stability": 0.35,          # Variable & expressive pitch like a real human
            "similarity_boost": 0.80,   # High clarity
            "style": 0.38,              # Boosts acting, emotion and cheerfulness
            "use_speaker_boost": True
        }
    }
    
    headers = {
        "xi-api-key": API_KEY,
        "Content-Type": "application/json",
        "Accept": "audio/mpeg"
    }
    
    filename = f"{index:02d}_{voice_name}_{desc}_{lang}.mp3"
    filepath = os.path.join(OUTPUT_DIR, filename)
    
    req = urllib.request.Request(url, data=json.dumps(payload).encode("utf-8"), headers=headers, method="POST")
    try:
        with urllib.request.urlopen(req) as response:
            audio_data = response.read()
            with open(filepath, "wb") as f:
                f.write(audio_data)
        print(f"[OK] Generated: {filename} ({len(audio_data)} bytes)")
    except urllib.error.HTTPError as e:
        err = e.read().decode("utf-8")
        print(f"[ERROR] Failed {filename}: {e.code} - {err}")
    except Exception as e:
        print(f"[ERROR] Failed {filename}: {e}")

def main():
    print("Fetching active voices from ElevenLabs...")
    for idx, v in enumerate(VOICES, start=1):
        for lang, text in TEXTS:
            generate_voice_sample(v["id"], v["name"], v["desc"], lang, text, idx)
    print("\nAll samples generated successfully in:", OUTPUT_DIR)

if __name__ == "__main__":
    main()
