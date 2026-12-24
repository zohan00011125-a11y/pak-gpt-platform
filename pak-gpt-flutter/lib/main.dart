import 'package:flutter/material.dart';
import 'screens/chat_screen.dart';

void main() => runApp(const PakGptApp());

class PakGptApp extends StatelessWidget {
  const PakGptApp({super.key});

  @override
  Widget build(BuildContext context) {
    const navy = Color(0xFF050816);
    return MaterialApp(
      title: 'PAK GPT',
      debugShowCheckedModeBanner: false,
      theme: ThemeData.dark(useMaterial3: true).copyWith(
        scaffoldBackgroundColor: navy,
        colorScheme: const ColorScheme.dark(
          primary: Color(0xFF8B5CF6),
          secondary: Color(0xFF3B82F6),
          surface: Color(0xFF0A0F24),
        ),
        appBarTheme: const AppBarTheme(backgroundColor: Color(0xFF0A0F24)),
      ),
      home: const ChatScreen(),
    );
  }
}
