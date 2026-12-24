# PAK GPT Android (Flutter)

Shares the same FastAPI backend (`pak-gpt-api`) as the website.
Secret AI keys never live in the app — only on the server.

## Setup (on a computer with Flutter SDK)
```bash
cd pak-gpt-flutter
flutter create . --org com.pakgpt --project-name pak_gpt   # generates android/ gradle files, keeps lib/
flutter pub get
flutter run
```
Note: `flutter create .` may overwrite AndroidManifest.xml — re-check that
INTERNET permission and label "PAK GPT" remain.

## Backend URL
- Android emulator: default `http://10.0.2.2:8000` reaches your computer.
- Real phone: run backend with `--host 0.0.0.0` and pass your LAN IP:
  `flutter run --dart-define=API_BASE_URL=http://192.168.1.10:8000`
- Production: `--dart-define=API_BASE_URL=https://your-api-domain`

## Status
Foundation: dark-navy/purple-blue theme, drawer with New Chat + profile,
chat bubbles, Live AI status chip, exact backend errors. Supabase sign-in
and cloud history come next (same account as website).
