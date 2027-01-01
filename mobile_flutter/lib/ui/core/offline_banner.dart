import 'package:flutter/material.dart';

/// Accessible offline status indicator (icon + text, never color alone).
class OfflineBanner extends StatelessWidget {
  const OfflineBanner({
    super.key,
    required this.message,
  });

  final String message;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      liveRegion: true,
      child: Container(
        width: double.infinity,
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
        decoration: BoxDecoration(
          color: const Color(0xFFFFF4D6),
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: const Color(0xFFC96F16), width: 1.5),
        ),
        child: Row(
          children: [
            const Icon(Icons.wifi_off, color: Color(0xFF4F2F00)),
            const SizedBox(width: 10),
            Expanded(
              child: Text(
                message,
                style: const TextStyle(
                  color: Color(0xFF4F2F00),
                  fontWeight: FontWeight.w600,
                  fontSize: 16,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
