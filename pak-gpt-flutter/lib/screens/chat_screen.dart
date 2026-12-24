import 'package:flutter/material.dart';
import '../services/api_service.dart';

class ChatScreen extends StatefulWidget {
  const ChatScreen({super.key});
  @override
  State<ChatScreen> createState() => _ChatScreenState();
}

class _ChatScreenState extends State<ChatScreen> {
  final _api = ApiService();
  final _controller = TextEditingController();
  final _messages = <ChatMessage>[];
  bool _sending = false;
  bool? _liveAi;
  String? _error;

  @override
  void initState() {
    super.initState();
    _api.checkHealth().then((v) => setState(() => _liveAi = v));
  }

  Future<void> _send() async {
    final text = _controller.text.trim();
    if (text.isEmpty || _sending) return;
    setState(() {
      _messages.add(ChatMessage('user', text));
      _controller.clear();
      _sending = true;
      _error = null;
    });
    try {
      final reply = await _api.sendChat(_messages.length > 50
          ? _messages.sublist(_messages.length - 50)
          : _messages);
      setState(() {
        _messages.add(ChatMessage('assistant', reply));
        _liveAi = true;
      });
    } catch (e) {
      setState(() => _error = e.toString().replaceFirst('Exception: ', ''));
    } finally {
      setState(() => _sending = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('PAK GPT'),
        actions: [
          Chip(
            label: Text(_liveAi == null
                ? 'Checking…'
                : _liveAi!
                    ? 'Live AI ON'
                    : 'Backend/key needed'),
            backgroundColor: _liveAi == true
                ? Colors.green.withValues(alpha: 0.2)
                : Colors.amber.withValues(alpha: 0.2),
          ),
          const SizedBox(width: 12),
        ],
      ),
      drawer: Drawer(
        child: SafeArea(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const Padding(
                padding: EdgeInsets.all(20),
                child: Text('PAK GPT\nAI Digital Workspace',
                    style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
              ),
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                child: FilledButton.icon(
                  onPressed: () => setState(() {
                    _messages.clear();
                    _error = null;
                    Navigator.pop(context);
                  }),
                  icon: const Icon(Icons.add),
                  label: const Text('New Chat'),
                ),
              ),
              const Spacer(),
              const ListTile(
                leading: CircleAvatar(child: Text('M')),
                title: Text('Guest'),
                subtitle: Text('Sign in to sync (Phase 3)'),
              ),
            ],
          ),
        ),
      ),
      body: Column(
        children: [
          Expanded(
            child: _messages.isEmpty
                ? const Center(
                    child: Padding(
                      padding: EdgeInsets.all(24),
                      child: Text('What can I create for you?',
                          style: TextStyle(fontSize: 26, fontWeight: FontWeight.bold),
                          textAlign: TextAlign.center),
                    ),
                  )
                : ListView.builder(
                    padding: const EdgeInsets.all(16),
                    itemCount: _messages.length,
                    itemBuilder: (context, i) {
                      final m = _messages[i];
                      final isUser = m.role == 'user';
                      return Align(
                        alignment: isUser ? Alignment.centerRight : Alignment.centerLeft,
                        child: Container(
                          margin: const EdgeInsets.only(bottom: 10),
                          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                          constraints: BoxConstraints(
                              maxWidth: MediaQuery.of(context).size.width * 0.85),
                          decoration: BoxDecoration(
                            gradient: isUser
                                ? const LinearGradient(
                                    colors: [Color(0xFF8B5CF6), Color(0xFF3B82F6)])
                                : null,
                            color: isUser ? null : const Color(0xFF111836),
                            borderRadius: BorderRadius.circular(16),
                          ),
                          child: SelectableText(m.content),
                        ),
                      );
                    },
                  ),
          ),
          if (_sending) const LinearProgressIndicator(),
          if (_error != null)
            Container(
              width: double.infinity,
              color: Colors.red.withValues(alpha: 0.15),
              padding: const EdgeInsets.all(12),
              child: Text(_error!, style: const TextStyle(color: Colors.redAccent)),
            ),
          SafeArea(
            child: Padding(
              padding: const EdgeInsets.all(12),
              child: Row(
                children: [
                  Expanded(
                    child: TextField(
                      controller: _controller,
                      minLines: 1,
                      maxLines: 4,
                      decoration: const InputDecoration(
                        hintText: 'Message PAK GPT…',
                        border: OutlineInputBorder(
                            borderRadius: BorderRadius.all(Radius.circular(16))),
                      ),
                      onSubmitted: (_) => _send(),
                    ),
                  ),
                  const SizedBox(width: 8),
                  FilledButton(
                    onPressed: _sending ? null : _send,
                    child: Text(_sending ? '…' : 'Send'),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
