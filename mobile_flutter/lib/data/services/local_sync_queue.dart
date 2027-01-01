import '../../domain/models/dashboard_summary.dart';

/// Offline-first sync queue contract aligned with Doc 24.
/// Stage 2/5 binds this interface to encrypted SQLite/Drift storage.
abstract interface class LocalSyncQueue {
  Future<void> enqueue(SyncOperation operation);
  Future<List<SyncOperation>> pending({int limit = 25});
  Future<void> markSynced(String operationId);
  Future<void> recordFailure(String operationId);
  Future<void> clearAll();
}
