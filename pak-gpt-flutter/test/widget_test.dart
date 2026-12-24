import 'package:flutter_test/flutter_test.dart';
import 'package:pak_gpt/main.dart';

void main() {
  testWidgets('PAK GPT home shows prompt', (tester) async {
    await tester.pumpWidget(const PakGptApp());
    expect(find.text('PAK GPT'), findsWidgets);
    expect(find.text('What can I create for you?'), findsOneWidget);
  });
}
