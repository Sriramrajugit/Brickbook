import 'dart:async';
import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'api_service.dart';

/// Logs the user out after a period of inactivity (same 15 min as the web app).
class SessionManager with WidgetsBindingObserver {
  SessionManager._();
  static final SessionManager instance = SessionManager._();

  static const Duration timeout = Duration(minutes: 15);

  final GlobalKey<NavigatorState> navigatorKey = GlobalKey<NavigatorState>();
  Timer? _timer;
  DateTime _lastActivity = DateTime.now();

  void start() {
    WidgetsBinding.instance.addObserver(this);
    _lastActivity = DateTime.now();
    _restartTimer();
  }

  /// Call on every user interaction.
  void recordActivity() {
    if (!ApiService.hasToken) return;
    _lastActivity = DateTime.now();
    _restartTimer();
  }

  void _restartTimer() {
    _timer?.cancel();
    _timer = Timer(timeout, _logoutIfIdle);
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    // Timers are unreliable while the app is in the background, so re-check on resume.
    if (state == AppLifecycleState.resumed) {
      _logoutIfIdle();
    }
  }

  Future<void> _logoutIfIdle() async {
    if (!ApiService.hasToken) return;
    if (DateTime.now().difference(_lastActivity) < timeout) {
      _restartTimer();
      return;
    }
    _timer?.cancel();
    ApiService.clearToken();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool('logged_out', true);

    final navigator = navigatorKey.currentState;
    final context = navigatorKey.currentContext;
    navigator?.pushNamedAndRemoveUntil('/login', (route) => false);
    if (context != null) {
      ScaffoldMessenger.maybeOf(context)?.showSnackBar(
        const SnackBar(content: Text('Session expired due to inactivity. Please log in again.')),
      );
    }
  }
}
