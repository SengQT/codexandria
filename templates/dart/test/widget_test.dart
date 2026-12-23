import 'package:flutter_test/flutter_test.dart';
import 'package:myapp/main.dart';

void main() {
  testWidgets('shows the greeting', (tester) async {
    await tester.pumpWidget(const MyApp());
    expect(find.text('Welcome to {{name}}'), findsOneWidget);
  });
}
