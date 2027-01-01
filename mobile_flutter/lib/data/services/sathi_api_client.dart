import 'dart:async';
import 'dart:convert';

import 'package:http/http.dart' as http;

/// Stage 1 API client service with request deduplication and clean timeout handling.
class SathiApiClient {
  SathiApiClient({
    required this.baseUrl,
    http.Client? httpClient,
  }) : _http = httpClient ?? http.Client();

  final String baseUrl;
  final http.Client _http;
  final Map<String, Future<Map<String, dynamic>>> _inflightGets = {};

  Future<Map<String, dynamic>> getJson(
    String path, {
    String locale = 'hi',
    Duration timeout = const Duration(seconds: 10),
  }) {
    final key = '$locale|$path';
    final existing = _inflightGets[key];
    if (existing != null) {
      return existing;
    }

    final future = _http
        .get(
          Uri.parse('$baseUrl$path'),
          headers: {
            'Accept': 'application/json',
            'Accept-Language': locale,
          },
        )
        .timeout(timeout)
        .then((res) {
          final decoded = jsonDecode(res.body) as Map<String, dynamic>;
          if (res.statusCode < 200 || res.statusCode >= 300) {
            throw Exception(decoded['error']?['message'] ?? 'HTTP ${res.statusCode}');
          }
          return decoded;
        })
        .whenComplete(() => _inflightGets.remove(key));

    _inflightGets[key] = future;
    return future;
  }
}
