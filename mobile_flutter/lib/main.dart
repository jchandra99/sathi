import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'ui/core/accessibility_prefs.dart';
import 'ui/core/sathi_theme.dart';
import 'ui/features/home/views/home_shell_view.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const ProviderScope(child: SathiApp()));
}

class SathiApp extends ConsumerWidget {
  const SathiApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    // Granular selectors prevent unnecessary top-level rebuilds (Stage 2 Item #18).
    final textScale = ref.watch(accessibilityPrefsProvider.select((p) => p.textScale));
    final highContrast = ref.watch(accessibilityPrefsProvider.select((p) => p.highContrast));

    return MaterialApp(
      title: 'Second Innings · SATHI',
      debugShowCheckedModeBanner: false,
      theme: highContrast ? ThemeData.highContrastLight() : SathiTheme.light(),
      builder: (context, child) {
        final media = MediaQuery.of(context);
        return MediaQuery(
          data: media.copyWith(textScaler: TextScaler.linear(textScale)),
          child: child ?? const SizedBox.shrink(),
        );
      },
      home: const HomeShellView(),
    );
  }
}
