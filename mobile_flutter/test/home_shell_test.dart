import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'package:sathi_mobile/main.dart';

void main() {
  testWidgets('Home shell renders Hindi-first navigation and language toggle', (tester) async {
    await tester.pumpWidget(const ProviderScope(child: SathiApp()));

    expect(find.text('Second Innings · साथी'), findsOneWidget);
    expect(find.text('English'), findsOneWidget);

    await tester.tap(find.text('English'));
    await tester.pump();

    expect(find.text('Second Innings · SATHI'), findsOneWidget);
    expect(find.text('हिंदी'), findsOneWidget);
  });
}
