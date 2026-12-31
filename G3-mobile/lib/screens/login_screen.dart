import 'dart:io';

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:http/http.dart' as http;
import 'package:package_info_plus/package_info_plus.dart';
import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';
import '../services/api_service.dart';
import 'package:local_auth/local_auth.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen>
    with SingleTickerProviderStateMixin, WidgetsBindingObserver {
  final TextEditingController userIdController = TextEditingController();
  final TextEditingController passwordController = TextEditingController();
  final FocusNode userIdFocus = FocusNode();
  final FocusNode passwordFocus = FocusNode();

  bool isLoading = false;
  String errorMessage = '';
  bool isPasswordVisible = false;
  bool userIdFocused = false;
  bool passwordFocused = false;
  late AnimationController _fadeController;
  final LocalAuthentication _localAuth = LocalAuthentication();

  bool _canUseBiometric = false;
  bool _isBiometricLoading = false;
  String currentVersion = "";

  @override
  void initState() {
    WidgetsBinding.instance.addObserver(this);
    WidgetsBinding.instance.addPostFrameCallback(
          (_) => afterFirstFrameRender(context),
    );
    super.initState();
    _fadeController = AnimationController(
      duration: const Duration(milliseconds: 300),
      vsync: this,
    );
    _fadeController.forward();

    userIdFocus.addListener(() {
      setState(() => userIdFocused = userIdFocus.hasFocus);
    });
    passwordFocus.addListener(() {
      setState(() => passwordFocused = passwordFocus.hasFocus);
    });
    _checkBiometricAndAutoLogin();
  }

  @override
  void dispose() {
    userIdController.dispose();
    passwordController.dispose();
    userIdFocus.dispose();
    passwordFocus.dispose();
    _fadeController.dispose();
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  //region Initial Setup
  Future<void> afterFirstFrameRender(BuildContext context) async {
    final packageInfo = await getAppVersion();

    setState(() {
      currentVersion =
      "${packageInfo['version']}(${packageInfo['buildNumber']})";
    });
  }

  //endregion

  Future<Map<String, String>> getAppVersion() async {
    final packageInfo = await PackageInfo.fromPlatform();
    String version = packageInfo.version;

    const flavor = String.fromEnvironment('SERVER');

    if (Platform.isIOS) {
      if (flavor == 'dev') {
        version = '$version-dev';
      } else if (flavor == 'prod') {
        version = '$version-prod';
      }
    }
    return {
      "version": version,
      "buildNumber": packageInfo.buildNumber,
    };
  }

  Future<void> _checkBiometricAndAutoLogin() async {
    try {
      final prefs = await SharedPreferences.getInstance();

      final token = prefs.getString('auth_token');

      final biometricEnabled =
          prefs.getBool('biometric_enabled') ?? false;

      final isSupported = await _localAuth.isDeviceSupported();
      final canCheck = await _localAuth.canCheckBiometrics;

      if (!mounted) return;

      setState(() {
        _canUseBiometric = isSupported && canCheck;
      });

      // No previous login
      if (token == null || token.isEmpty) {
        return;
      }

      // User has not enabled biometric
      if (!biometricEnabled) {
        return;
      }

      // Device doesn't support biometric
      if (!isSupported || !canCheck) {
        return;
      }

      // Automatically show biometric when app opens
      await _authenticateWithBiometric();

    } catch (e) {
      debugPrint('Biometric startup error: $e');
    }
  }

  // Future<void> _checkBiometricAvailability() async {
  //   try {
  //     final bool isSupported = await _localAuth.isDeviceSupported();
  //     final bool canCheck = await _localAuth.canCheckBiometrics;
  //
  //     if (!mounted) return;
  //
  //     setState(() {
  //       _canUseBiometric = isSupported && canCheck;
  //     });
  //   } catch (e) {
  //     debugPrint('Biometric availability error: $e');
  //   }
  // }

  Future<void> _authenticateWithBiometric() async {
    if (_isBiometricLoading) return;

    setState(() {
      _isBiometricLoading = true;
      errorMessage = '';
    });

    try {
      final authenticated = await _localAuth.authenticate(
        localizedReason: 'Authenticate to log in to BrickBook',
      );

      if (!mounted) return;

      if (authenticated) {
        final prefs = await SharedPreferences.getInstance();

        final token = prefs.getString('auth_token');

        if (!mounted) return;

        if (token != null && token.isNotEmpty) {
          ApiService.setToken(token);

          Navigator.of(context).pushReplacementNamed('/');
        } else {
          setState(() {
            errorMessage =
            'Please log in with your email and password first.';
          });
        }
      }
    } on PlatformException catch (e) {
      debugPrint('Biometric error: ${e.code}');
      debugPrint('Biometric description: ${e.message}');

      if (!mounted) return;

      setState(() {
        errorMessage = 'Biometric authentication failed.';
      });
    } catch (e) {
      debugPrint('Biometric error: $e');

      if (!mounted) return;

      setState(() {
        errorMessage = 'Biometric authentication failed.';
      });
    } finally {
      if (mounted) {
        setState(() {
          _isBiometricLoading = false;
        });
      }
    }
  }

  Future<void> handleLogin() async {
    if (userIdController.text.isEmpty || passwordController.text.isEmpty) {
      setState(() => errorMessage = 'Please enter both email and password');
      return;
    }

    setState(() {
      isLoading = true;
      errorMessage = '';
    });

    try {
      final response = await http.post(
        Uri.parse('${ApiService.baseUrl}/login'),
        headers: {'Content-Type': 'application/json'},
        body: json.encode({
          'userId': userIdController.text,
          'password': passwordController.text,
        }),
      );

      if (kDebugMode) {
        print('🔐 Login response status: ${response.statusCode}');
      }

      if (response.statusCode == 200) {
        final Map<String, dynamic> responseBody = json.decode(response.body);
        if (kDebugMode) {
          print('🔐 Login response body: $responseBody');
        }
        final String? token = responseBody['token'];
        if (kDebugMode) {
          print('🔑 Extracted token: $token');
        }

        if (token != null && token.isNotEmpty) {
          final prefs = await SharedPreferences.getInstance();

          await prefs.setString('auth_token', token);

          // Enable biometric login for future app launches
          await prefs.setBool('biometric_enabled', true);

          ApiService.setToken(token);
        } else {
          if (kDebugMode) {
            print('❌ No token in login response!');
          }
        }

        if (!mounted) return;
        Navigator.of(context).pushReplacementNamed('/');
      } else {
        final error = json.decode(response.body);
        setState(() {
          errorMessage = error['error'] ?? 'Login failed';
          isLoading = false;
        });
        if (kDebugMode) {
          print('❌ Login failed: $errorMessage');
        }
      }
    } catch (e) {
      setState(() {
        errorMessage = 'Connection error: ${e.toString()}';
        isLoading = false;
      });
      if (kDebugMode) {
        print('❌ Exception: $e');
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    const red = Color(0xFFEA202E);
    const coral = Color(0xFFFF4B3F);
    final size = MediaQuery.sizeOf(context);
    final compact = size.height < 760;

    return Scaffold(
      backgroundColor: const Color(0xFFF7F8FA),
      body: SafeArea(
        top: false,
        child: LayoutBuilder(
          builder: (context, constraints) => SingleChildScrollView(
            physics: const ClampingScrollPhysics(),
            child: ConstrainedBox(
              constraints: BoxConstraints(minHeight: constraints.maxHeight),
              child: Column(
                children: [
                  // Brand panel with the supplied BrickBook logo.
                  Container(
                    width: double.infinity,
                    height: compact ? 330 : 390,
                    padding: EdgeInsets.fromLTRB(30, MediaQuery.paddingOf(context).top + 24, 30, 38),
                    decoration: const BoxDecoration(
                      gradient: LinearGradient(
                        begin: Alignment.topLeft,
                        end: Alignment.bottomRight,
                        colors: [Color(0xFFD71932), Color(0xFFFF5142)],
                      ),
                      borderRadius: BorderRadius.vertical(bottom: Radius.circular(34)),
                    ),
                    child: Stack(
                      children: [
                        const _LoginDecorations(),
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Image.asset(
                              'assets/ic_brickbook_logo.png',
                              // height: 58,
                              fit: BoxFit.fitHeight,
                              alignment: Alignment.centerLeft,
                            ),
                            const Spacer(),
                            const Text(
                              'Welcome back',
                              style: TextStyle(color: Colors.white, fontSize: 30, fontWeight: FontWeight.w800, height: 1.1),
                            ),
                            const SizedBox(height: 8),
                            Text('Your projects. Your records.',
                                style: TextStyle(color: Colors.white.withValues(alpha: .88), fontSize: 16, fontWeight: FontWeight.w500)),
                          ],
                        ),
                      ],
                    ),
                  ),
                  Transform.translate(
                    offset: const Offset(0, -26),
                    child: Container(
                      width: double.infinity,
                      constraints: const BoxConstraints(maxWidth: 520),
                      padding: EdgeInsets.fromLTRB(28, compact ? 28 : 38, 28, 26),
                      decoration: const BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.vertical(top: Radius.circular(34)),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          _loginInput(
                            controller: userIdController,
                            focusNode: userIdFocus,
                            hint: 'Email address',
                            keyboardType: TextInputType.emailAddress,
                            action: TextInputAction.next,
                            onSubmitted: (_) => passwordFocus.requestFocus(),
                          ),
                          const SizedBox(height: 16),
                          _loginInput(
                            controller: passwordController,
                            focusNode: passwordFocus,
                            hint: 'Password',
                            obscure: !isPasswordVisible,
                            action: TextInputAction.done,
                            onSubmitted: (_) => handleLogin(),
                            trailing: TextButton(
                              onPressed: () => setState(() => isPasswordVisible = !isPasswordVisible),
                              style: TextButton.styleFrom(foregroundColor: const Color(0xFF687386), padding: const EdgeInsets.symmetric(horizontal: 10)),
                              child: Text(isPasswordVisible ? 'HIDE' : 'SHOW', style: const TextStyle(fontWeight: FontWeight.w700)),
                            ),
                          ),
                          Align(
                            alignment: Alignment.centerRight,
                            child: TextButton(
                              onPressed: () {},
                              style: TextButton.styleFrom(foregroundColor: coral),
                              child: const Text('Forgot password?', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 14)),
                            ),
                          ),
                          if (errorMessage.isNotEmpty) ...[
                            Container(
                              padding: const EdgeInsets.all(12),
                              decoration: BoxDecoration(color: const Color(0xFFFFF0F0), borderRadius: BorderRadius.circular(12)),
                              child: Text(errorMessage, style: const TextStyle(color: Color(0xFFB42332), fontSize: 13)),
                            ),
                            const SizedBox(height: 14),
                          ],
                          SizedBox(
                            height: 58,
                            child: DecoratedBox(
                              decoration: BoxDecoration(
                                gradient: const LinearGradient(colors: [red, coral]),
                                borderRadius: BorderRadius.circular(18),
                                boxShadow: [BoxShadow(color: red.withValues(alpha: .22), blurRadius: 20, offset: const Offset(0, 8))],
                              ),
                              child: ElevatedButton(
                                onPressed: isLoading ? null : handleLogin,
                                style: ElevatedButton.styleFrom(backgroundColor: Colors.transparent, shadowColor: Colors.transparent, disabledBackgroundColor: Colors.transparent, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18))),
                                child: isLoading
                                    ? const SizedBox(width: 22, height: 22, child: CircularProgressIndicator(strokeWidth: 2.5, color: Colors.white))
                                    : const Text('Log in', style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.w800)),
                              ),
                            ),
                          ),
                          if (_canUseBiometric) ...[
                            const SizedBox(height: 24),
                            const Row(children: [Expanded(child: Divider(color: Color(0xFFE5E8ED))), Padding(padding: EdgeInsets.symmetric(horizontal: 14), child: Text('or', style: TextStyle(color: Color(0xFF8992A1)))), Expanded(child: Divider(color: Color(0xFFE5E8ED)))]),
                            const SizedBox(height: 20),
                            SizedBox(
                              height: 56,
                              child: OutlinedButton.icon(
                                onPressed: _isBiometricLoading ? null : _authenticateWithBiometric,
                                icon: _isBiometricLoading ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2)) : const Icon(Icons.fingerprint_rounded),
                                label: Text(_isBiometricLoading ? 'Authenticating...' : 'Use fingerprint / Face unlock', style: const TextStyle(fontWeight: FontWeight.w700)),
                                style: OutlinedButton.styleFrom(foregroundColor: const Color(0xFF222A35), side: const BorderSide(color: Color(0xFFE5E8ED), width: 1.5), shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18))),
                              ),
                            ),
                          ],
                          SizedBox(height: compact ? 24 : 36),
                          Center(child: Text('Secure login powered by BrickBook · v$currentVersion', textAlign: TextAlign.center, style: const TextStyle(color: Color(0xFF929AA7), fontSize: 12))),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _loginInput({
    required TextEditingController controller,
    required FocusNode focusNode,
    required String hint,
    TextInputType? keyboardType,
    TextInputAction? action,
    bool obscure = false,
    Widget? trailing,
    ValueChanged<String>? onSubmitted,
  }) {
    return AnimatedContainer(
      duration: const Duration(milliseconds: 160),
      height: 62,
      decoration: BoxDecoration(
        color: const Color(0xFFF3F4F6),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: focusNode.hasFocus ? const Color(0xFFFFA2A2) : Colors.transparent, width: 1.5),
      ),
      child: TextField(
        controller: controller,
        focusNode: focusNode,
        keyboardType: keyboardType,
        textInputAction: action,
        obscureText: obscure,
        onSubmitted: onSubmitted,
        decoration: InputDecoration(hintText: hint, hintStyle: const TextStyle(color: Color(0xFF778293), fontSize: 16), contentPadding: const EdgeInsets.symmetric(horizontal: 20, vertical: 18), border: InputBorder.none, suffixIcon: trailing),
        style: const TextStyle(color: Color(0xFF202833), fontSize: 16),
      ),
    );
  }
}

class _LoginDecorations extends StatelessWidget {
  const _LoginDecorations();

  @override
  Widget build(BuildContext context) {
    return const IgnorePointer(
      child: Stack(
        children: [
          Positioned(right: 8, top: 18, child: _Pill(width: 130, height: 38)),
          Positioned(right: 54, top: 82, child: _Pill(width: 132, height: 38)),
          Positioned(right: 8, top: 148, child: _Pill(width: 130, height: 38)),
        ],
      ),
    );
  }
}

class _Pill extends StatelessWidget {
  const _Pill({required this.width, required this.height});
  final double width;
  final double height;

  @override
  Widget build(BuildContext context) => Container(
    width: width,
    height: height,
    decoration: BoxDecoration(color: Colors.white.withValues(alpha: .12), borderRadius: BorderRadius.circular(9)),
  );
}
