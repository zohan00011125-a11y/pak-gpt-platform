import 'dart:convert';
import 'package:http/http.dart' as http;
import '../config.dart';

class ChatMessage {
  final String role; // user | assistant
  final String content;
  const ChatMessage(this.role, this.content);
  Map<String, String> toJson() => {'role': role, 'content': content};
}

class ApiService {
  Future<bool> checkHealth() async {
    try {
      final res = await http
          .get(Uri.parse('$apiBaseUrl/health'))
          .timeout(const Duration(seconds: 8));
      if (res.statusCode != 200) return false;
      final data = jsonDecode(res.body) as Map<String, dynamic>;
      return data['ai_configured'] == true;
    } catch (_) {
      return false;
    }
  }

  Future<String> sendChat(List<ChatMessage> messages) async {
    final http.Response res;
    try {
      res = await http
          .post(
            Uri.parse('$apiBaseUrl/api/chat'),
            headers: {'Content-Type': 'application/json'},
            body: jsonEncode({'messages': messages.map((m) => m.toJson()).toList()}),
          )
          .timeout(const Duration(seconds: 90));
    } catch (_) {
      throw Exception('Cannot reach PAK GPT backend at $apiBaseUrl. '
          'Start it with: uvicorn app.main:app --host 0.0.0.0 --port 8000');
    }
    final data = jsonDecode(res.body) as Map<String, dynamic>;
    if (res.statusCode != 200) {
      throw Exception(data['detail'] ?? 'Backend error (HTTP ${res.statusCode})');
    }
    return data['reply'] as String;
  }
}
