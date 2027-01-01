import 'package:flutter_riverpod/flutter_riverpod.dart';

/// Immutable senior-friendly accessibility preferences (Stage 2).
class AccessibilityPrefs {
  const AccessibilityPrefs({
    this.textScale = 1.0,
    this.highContrast = false,
    this.reducedMotion = false,
  });

  final double textScale; // 1.0 normal | 1.15 large | 1.3 xlarge
  final bool highContrast;
  final bool reducedMotion;

  AccessibilityPrefs copyWith({
    double? textScale,
    bool? highContrast,
    bool? reducedMotion,
  }) {
    return AccessibilityPrefs(
      textScale: textScale ?? this.textScale,
      highContrast: highContrast ?? this.highContrast,
      reducedMotion: reducedMotion ?? this.reducedMotion,
    );
  }
}

class AccessibilityPrefsNotifier extends StateNotifier<AccessibilityPrefs> {
  AccessibilityPrefsNotifier() : super(const AccessibilityPrefs());

  void setTextScale(double scale) => state = state.copyWith(textScale: scale);
  void toggleHighContrast() => state = state.copyWith(highContrast: !state.highContrast);
  void toggleReducedMotion() => state = state.copyWith(reducedMotion: !state.reducedMotion);
}

final accessibilityPrefsProvider =
    StateNotifierProvider<AccessibilityPrefsNotifier, AccessibilityPrefs>(
  (ref) => AccessibilityPrefsNotifier(),
);
