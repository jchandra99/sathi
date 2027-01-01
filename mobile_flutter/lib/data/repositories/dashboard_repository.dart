import '../../domain/models/dashboard_summary.dart';
import '../services/sathi_api_client.dart';

/// Repository layer isolating HTTP/cache logic from ViewModels.
class DashboardRepository {
  DashboardRepository({required SathiApiClient apiClient}) : _apiClient = apiClient;

  final SathiApiClient _apiClient;

  Future<DashboardSummary> fetchSummary({String locale = 'hi'}) async {
    final envelope = await _apiClient.getJson(
      '/dashboard/summary?lang=$locale',
      locale: locale,
    );
    return DashboardSummary.fromEnvelope(envelope);
  }
}
