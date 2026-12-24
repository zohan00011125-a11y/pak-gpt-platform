/// Backend base URL. For a real phone use your computer's LAN IP or the
/// deployed API URL, e.g. --dart-define=API_BASE_URL=https://api.example.com
/// Secret AI keys never live in the app; they stay on the FastAPI server.
const String apiBaseUrl = String.fromEnvironment(
  'API_BASE_URL',
  defaultValue: 'http://10.0.2.2:8000', // Android emulator -> host machine
);
