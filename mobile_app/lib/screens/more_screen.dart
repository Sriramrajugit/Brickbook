import 'package:flutter/material.dart';
import '../widgets/app_nav.dart';

/// Entry point of the More section: loads package access, then opens the first tab.
class MoreScreen extends StatefulWidget {
  const MoreScreen({super.key});

  @override
  State<MoreScreen> createState() => _MoreScreenState();
}

class _MoreScreenState extends State<MoreScreen> {
  @override
  void initState() {
    super.initState();
    _open();
  }

  Future<void> _open() async {
    await MoreAccess.load();
    if (!mounted) return;
    Navigator.pushReplacementNamed(
      context,
      MoreAccess.showBills ? '/bills' : '/accounts',
    );
  }

  @override
  Widget build(BuildContext context) {
    return const Scaffold(
      body: Center(child: CircularProgressIndicator()),
    );
  }
}
