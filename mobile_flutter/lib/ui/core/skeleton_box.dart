import 'package:flutter/material.dart';

/// Fixed-dimension skeleton block to prevent layout shift (CLS) while API loads.
class SkeletonBox extends StatelessWidget {
  const SkeletonBox({
    super.key,
    required this.height,
    this.width = double.infinity,
    this.radius = 12,
  });

  final double height;
  final double width;
  final double radius;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: width,
      height: height,
      decoration: BoxDecoration(
        color: const Color(0xFFD6E8E2),
        borderRadius: BorderRadius.circular(radius),
      ),
    );
  }
}
