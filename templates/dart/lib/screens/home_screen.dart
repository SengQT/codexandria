import 'package:material_ui/material_ui.dart';

import '../services/greeting.dart';

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('{{name}}')),
      body: Center(child: Text(greet('{{name}}'))),
    );
  }
}
