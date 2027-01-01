import 'package:flutter/material.dart';

/// Hybrid senior-friendly skeuomorphic 3D design tokens (ADR-0001 D2).
class SathiTheme {
  SathiTheme._();

  static const Color seaLight = Color(0xFFE4F2ED);
  static const Color seaBase = Color(0xFFCCE5DC);
  static const Color surfaceCard = Color(0xFFF8FBFA);
  static const Color textNavy = Color(0xFF153B50);
  static const Color textMuted = Color(0xFF35586B);
  static const Color accentTeal = Color(0xFF087E8B);
  static const Color accentSky = Color(0xFF2F89C5);
  static const Color accentGreen = Color(0xFF287D4B);
  static const Color accentYellow = Color(0xFFD9A01B);
  static const Color alertRed = Color(0xFFB42318);

  static ThemeData light() {
    return ThemeData(
      useMaterial3: true,
      scaffoldBackgroundColor: seaLight,
      colorScheme: ColorScheme.fromSeed(
        seedColor: accentTeal,
        primary: accentSky,
        secondary: accentGreen,
        error: alertRed,
        surface: surfaceCard,
      ),
      textTheme: const TextTheme(
        headlineSmall: TextStyle(
          fontSize: 22,
          fontWeight: FontWeight.w700,
          color: textNavy,
          height: 1.3,
        ),
        titleMedium: TextStyle(
          fontSize: 19,
          fontWeight: FontWeight.w600,
          color: textNavy,
          height: 1.3,
        ),
        bodyLarge: TextStyle(
          fontSize: 18,
          fontWeight: FontWeight.w400,
          color: textNavy,
          height: 1.5,
        ),
        bodyMedium: TextStyle(
          fontSize: 16,
          fontWeight: FontWeight.w400,
          color: textMuted,
          height: 1.45,
        ),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          minimumSize: const Size(48, 52),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(16),
          ),
          textStyle: const TextStyle(fontSize: 17, fontWeight: FontWeight.w600),
        ),
      ),
    );
  }

  static BoxDecoration card3D({Color? topAccent}) {
    final accent = topAccent ?? accentTeal;
    final lightTint = Color.lerp(Colors.white, accent, 0.16) ?? Colors.white;
    return BoxDecoration(
      borderRadius: BorderRadius.circular(24),
      gradient: LinearGradient(
        begin: Alignment.topLeft,
        end: Alignment.bottomRight,
        colors: [Colors.white, lightTint],
      ),
      border: Border.all(
        color: Color.lerp(accent, Colors.white, 0.35) ?? accent,
        width: 1.8,
      ),
      boxShadow: [
        BoxShadow(
          color: accent.withValues(alpha: 0.28),
          blurRadius: 18,
          offset: const Offset(0, 9),
        ),
        BoxShadow(
          color: accent.withValues(alpha: 0.45),
          blurRadius: 0,
          offset: const Offset(0, 4),
        ),
      ],
    );
  }
}
