from youtube_transcript_api import YouTubeTranscriptApi

videoId = "FxgM9k1rg0Q"
api = YouTubeTranscriptApi()

print("=" * 60)
print(f"Diagnosing: {videoId}")
print("=" * 60)

transcript_list = api.list(videoId)

for t in transcript_list:
    print(f"\nLanguage:      {t.language}")
    print(f"  Code:         {t.language_code}")
    print(f"  Generated:    {t.is_generated}")
    print(f"  Translatable: {t.is_translatable}")
    if t.is_translatable:
        langs = [l.language_code for l in t.translation_languages]
        print(f"  Can translate to: {langs[:10]}{'...' if len(langs) > 10 else ''}")