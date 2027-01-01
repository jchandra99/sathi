import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../data/repositories/dashboard_repository.dart';
import '../../../data/services/sathi_api_client.dart';
import '../../../domain/models/dashboard_summary.dart';
import '../../core/sathi_theme.dart';
import '../../core/skeleton_box.dart';

final localeProvider = StateProvider<String>((ref) => 'hi');

final apiBaseUrlProvider = Provider<String>(
  (ref) => const String.fromEnvironment(
    'SATHI_API_URL',
    defaultValue: 'http://10.0.2.2:8080/api/v1',
  ),
);

final apiClientProvider = Provider<SathiApiClient>((ref) {
  return SathiApiClient(baseUrl: ref.watch(apiBaseUrlProvider));
});

final dashboardRepositoryProvider = Provider<DashboardRepository>((ref) {
  return DashboardRepository(apiClient: ref.watch(apiClientProvider));
});

final dashboardSummaryProvider = FutureProvider<DashboardSummary>((ref) {
  final locale = ref.watch(localeProvider);
  return ref.watch(dashboardRepositoryProvider).fetchSummary(locale: locale);
});

/// Stage 1 senior-friendly Home shell with skeleton loaders, 5-tab navigation
/// (Home, Finance, Earn, Services, Profile), Hindi/English toggle, and debounced search.
class HomeShellView extends ConsumerStatefulWidget {
  const HomeShellView({super.key});

  @override
  ConsumerState<HomeShellView> createState() => _HomeShellViewState();
}

class _HomeShellViewState extends ConsumerState<HomeShellView> {
  int _tabIndex = 0;
  Timer? _debounce;
  String _searchTerm = '';

  @override
  void dispose() {
    _debounce?.cancel();
    super.dispose();
  }

  void _onSearchChanged(String value) {
    _debounce?.cancel();
    _debounce = Timer(const Duration(milliseconds: 350), () {
      if (!mounted) return;
      setState(() => _searchTerm = value.trim());
    });
  }

  @override
  Widget build(BuildContext context) {
    final locale = ref.watch(localeProvider);
    final isHindi = locale == 'hi';
    final summaryAsync = ref.watch(dashboardSummaryProvider);

    return Scaffold(
      appBar: AppBar(
        backgroundColor: SathiTheme.seaLight,
        elevation: 0,
        title: Text(isHindi ? 'Second Innings · साथी' : 'Second Innings · SATHI'),
        actions: [
          Padding(
            padding: const EdgeInsets.only(right: 12),
            child: TextButton(
              onPressed: () {
                ref.read(localeProvider.notifier).state = isHindi ? 'en' : 'hi';
              },
              style: TextButton.styleFrom(minimumSize: const Size(48, 48)),
              child: Text(isHindi ? 'English' : 'हिंदी'),
            ),
          ),
        ],
      ),
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.all(18),
          children: [
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
              decoration: SathiTheme.card3D(),
              child: TextField(
                onChanged: _onSearchChanged,
                decoration: InputDecoration(
                  border: InputBorder.none,
                  icon: const Icon(Icons.search, color: SathiTheme.accentTeal),
                  hintText: isHindi
                      ? 'खोजें: मेंटरिंग, योग, डिजिटल मदद...'
                      : 'Search: mentoring, yoga, digital help...',
                ),
              ),
            ),
            if (_searchTerm.isNotEmpty)
              Padding(
                padding: const EdgeInsets.only(top: 10),
                child: Text(
                  isHindi ? 'खोज शब्द: $_searchTerm' : 'Active query: $_searchTerm',
                  style: Theme.of(context).textTheme.bodyMedium,
                ),
              ),
            const SizedBox(height: 18),
            summaryAsync.when(
              loading: () => const Column(
                children: [
                  SkeletonBox(height: 108, radius: 22),
                  SizedBox(height: 14),
                  SkeletonBox(height: 108, radius: 22),
                  SizedBox(height: 14),
                  SkeletonBox(height: 108, radius: 22),
                ],
              ),
              error: (_, __) => Container(
                padding: const EdgeInsets.all(20),
                decoration: SathiTheme.card3D(topAccent: SathiTheme.alertRed),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      isHindi
                          ? 'इंटरनेट या सर्वर से जुड़ने में समस्या।'
                          : 'Unable to reach server right now.',
                      style: Theme.of(context).textTheme.titleMedium,
                    ),
                    const SizedBox(height: 10),
                    ElevatedButton(
                      onPressed: () => ref.invalidate(dashboardSummaryProvider),
                      child: Text(isHindi ? 'पुनः प्रयास करें' : 'Retry'),
                    ),
                  ],
                ),
              ),
              data: (summary) => Column(
                children: summary.pillars
                    .map(
                      (pillar) => Padding(
                        padding: const EdgeInsets.only(bottom: 14),
                        child: Container(
                          width: double.infinity,
                          padding: const EdgeInsets.all(20),
                          decoration: SathiTheme.card3D(
                            topAccent: _accentFor(pillar.colorToken),
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                pillar.title,
                                style: Theme.of(context).textTheme.titleMedium,
                              ),
                              const SizedBox(height: 4),
                              Text(
                                pillar.subtitle,
                                style: Theme.of(context).textTheme.bodyMedium,
                              ),
                            ],
                          ),
                        ),
                      ),
                    )
                    .toList(growable: false),
              ),
            ),
          ],
        ),
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _tabIndex,
        onDestinationSelected: (idx) => setState(() => _tabIndex = idx),
        destinations: [
          NavigationDestination(
            icon: const Icon(Icons.home_outlined),
            label: isHindi ? 'होम' : 'Home',
          ),
          NavigationDestination(
            icon: const Icon(Icons.account_balance_wallet_outlined),
            label: isHindi ? 'वित्त' : 'Finance',
          ),
          NavigationDestination(
            icon: const Icon(Icons.work_outline),
            label: isHindi ? 'आय' : 'Earn',
          ),
          NavigationDestination(
            icon: const Icon(Icons.grid_view_outlined),
            label: isHindi ? 'सेवाएँ' : 'Services',
          ),
          NavigationDestination(
            icon: const Icon(Icons.person_outline),
            label: isHindi ? 'प्रोफ़ाइल' : 'Profile',
          ),
        ],
      ),
    );
  }

  Color _accentFor(String token) {
    return switch (token) {
      'sky' => SathiTheme.accentSky,
      'green' => SathiTheme.accentGreen,
      'yellow' => SathiTheme.accentYellow,
      _ => SathiTheme.accentTeal,
    };
  }
}
