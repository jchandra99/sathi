/// Immutable domain model for the Stage 1 dashboard summary.
class PillarSummary {
  const PillarSummary({
    required this.key,
    required this.title,
    required this.subtitle,
    required this.status,
    required this.colorToken,
  });

  final String key;
  final String title;
  final String subtitle;
  final String status;
  final String colorToken;

  factory PillarSummary.fromJson(Map<String, dynamic> json) {
    return PillarSummary(
      key: json['key'] as String? ?? '',
      title: json['title'] as String? ?? '',
      subtitle: json['subtitle'] as String? ?? '',
      status: json['status'] as String? ?? '',
      colorToken: json['color_token'] as String? ?? 'teal',
    );
  }
}

class DashboardSummary {
  const DashboardSummary({
    required this.pillars,
    required this.activeListings,
    required this.verifiedListings,
    required this.cacheStatus,
  });

  final List<PillarSummary> pillars;
  final int activeListings;
  final int verifiedListings;
  final String cacheStatus;

  factory DashboardSummary.fromEnvelope(Map<String, dynamic> envelope) {
    final data = envelope['data'] as Map<String, dynamic>? ?? {};
    final meta = envelope['meta'] as Map<String, dynamic>? ?? {};
    final stats = data['stats'] as Map<String, dynamic>? ?? {};
    final rawPillars = data['pillars'] as List<dynamic>? ?? [];

    return DashboardSummary(
      pillars: rawPillars
          .whereType<Map<String, dynamic>>()
          .map(PillarSummary.fromJson)
          .toList(growable: false),
      activeListings: stats['active_listings'] as int? ?? 0,
      verifiedListings: stats['verified_listings'] as int? ?? 0,
      cacheStatus: (meta['cache_status'] as String? ?? 'unknown').toUpperCase(),
    );
  }
}

/// Offline sync operation metadata aligned with Doc 24 specification.
class SyncOperation {
  const SyncOperation({
    required this.operationId,
    required this.entityType,
    required this.entityId,
    required this.action,
    required this.idempotencyKey,
    required this.createdAtUtc,
    this.retryCount = 0,
  });

  final String operationId;
  final String entityType;
  final String entityId;
  final String action;
  final String idempotencyKey;
  final DateTime createdAtUtc;
  final int retryCount;
}
