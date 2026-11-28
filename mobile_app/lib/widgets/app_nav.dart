import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../services/api_service.dart';

const Color kAccent = Color(0xFF4184F3);
const Color kTextDark = Color(0xFF3F4150);
const Color kTextMuted = Color(0xFF9B9BAA);

const List<String> _tabRoutes = [
  '/',
  '/transactions',
  '/attendance',
  '/payroll',
  '/more',
];

/// Routes that belong to the "More" tab (highlights More in the bottom bar).
const List<String> settingsRoutes = ['/accounts', '/categories', '/employees'];

/// Bottom navigation shared by all main screens.
/// [currentRoute] is the route of the screen showing the bar.
class AppBottomNav extends StatelessWidget {
  final String currentRoute;

  const AppBottomNav({super.key, required this.currentRoute});

  int get _index {
    final i = _tabRoutes.indexOf(currentRoute);
    return i >= 0 ? i : 4;
  }

  @override
  Widget build(BuildContext context) {
    final cs = Theme.of(context).colorScheme;
    return Container(
      decoration: BoxDecoration(
        border: Border(top: BorderSide(color: cs.outlineVariant)),
      ),
      child: BottomNavigationBar(
        currentIndex: _index,
        type: BottomNavigationBarType.fixed,
        backgroundColor: cs.surface,
        elevation: 0,
        selectedItemColor: kAccent,
        unselectedItemColor: cs.onSurface.withOpacity(0.75),
        selectedFontSize: 12,
        unselectedFontSize: 12,
        onTap: (i) {
          // Already inside the More group: nothing to do.
          if (i == 4 && _index == 4) return;
          if (_tabRoutes[i] == currentRoute) return;
          Navigator.pushReplacementNamed(context, _tabRoutes[i]);
        },
        items: const [
          BottomNavigationBarItem(
            icon: Icon(Icons.dashboard_outlined),
            activeIcon: Icon(Icons.dashboard),
            label: 'Dashboard',
          ),
          BottomNavigationBarItem(
            icon: Icon(Icons.receipt_long_outlined),
            activeIcon: Icon(Icons.receipt_long),
            label: 'Transaction',
          ),
          BottomNavigationBarItem(
            icon: Icon(Icons.calendar_today_outlined),
            activeIcon: Icon(Icons.calendar_today),
            label: 'Attendance',
          ),
          BottomNavigationBarItem(
            icon: Icon(Icons.account_balance_wallet_outlined),
            activeIcon: Icon(Icons.account_balance_wallet),
            label: 'Payroll',
          ),
          BottomNavigationBarItem(
            icon: Icon(Icons.more_horiz),
            label: 'More',
          ),
        ],
      ),
    );
  }
}

/// Logout button shown at the top right of every screen.
class LogoutAction extends StatelessWidget {
  const LogoutAction({super.key});

  @override
  Widget build(BuildContext context) {
    return IconButton(
      icon: const Icon(Icons.logout),
      tooltip: 'Logout',
      onPressed: () async {
        final navigator = Navigator.of(context);
        ApiService.clearToken();
        final prefs = await SharedPreferences.getInstance();
        await prefs.setBool('logged_out', true);
        navigator.pushNamedAndRemoveUntil('/login', (route) => false);
      },
    );
  }
}

/// Decides which tabs appear under "More" (Bills needs STRUCTURE or above).
class MoreAccess {
  static bool showBills = true;

  static Future<void> load() async {
    try {
      final companies = await ApiService.getCompanies();
      if (companies.isNotEmpty) {
        final package = companies.first.package;
        showBills = package == 'STRUCTURE' || package == 'LANDMARK';
      }
    } catch (_) {}
  }
}

/// Top tabs of the More section: Bills & Invoices / Settings / Reports.
/// Under Settings a second row shows Account / Categories / Employee & Partners.
class MoreTabs extends StatelessWidget implements PreferredSizeWidget {
  final String currentRoute;

  const MoreTabs({super.key, required this.currentRoute});

  bool get _inSettings => settingsRoutes.contains(currentRoute);

  @override
  Size get preferredSize => Size.fromHeight(_inSettings ? 88 : 44);

  @override
  Widget build(BuildContext context) {
    final main = [
      if (MoreAccess.showBills) ['/bills', 'Bills & Invoices'],
      ['/accounts', 'Settings'],
      ['/reports', 'Reports'],
    ];
    const sub = [
      ['/accounts', 'Account'],
      ['/categories', 'Categories'],
      ['/employees', 'Employee & Partners'],
    ];
    return Column(
      children: [
        _row(
          context,
          main,
          (r) => r == '/accounts' ? _inSettings : r == currentRoute,
        ),
        if (_inSettings)
          _row(context, sub, (r) => r == currentRoute, small: true),
      ],
    );
  }

  Widget _row(
    BuildContext context,
    List<List<String>> tabs,
    bool Function(String route) isActive, {
    bool small = false,
  }) {
    final cs = Theme.of(context).colorScheme;
    return Container(
      height: 44,
      color: small ? cs.surfaceContainerHighest : cs.surface,
      child: Row(
        children: [
          for (final t in tabs)
            Expanded(
              child: InkWell(
                onTap: () {
                  if (!isActive(t[0])) {
                    Navigator.pushReplacementNamed(context, t[0]);
                  }
                },
                child: Container(
                  alignment: Alignment.center,
                  decoration: BoxDecoration(
                    border: Border(
                      bottom: BorderSide(
                        color: isActive(t[0]) ? kAccent : Colors.transparent,
                        width: 2,
                      ),
                    ),
                  ),
                  child: Text(
                    t[1],
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      fontSize: small ? 12 : 13,
                      fontWeight: FontWeight.w600,
                      color: isActive(t[0]) ? kAccent : cs.onSurface,
                    ),
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }
}

