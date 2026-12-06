import 'package:sqflite/sqflite.dart';
import 'package:path/path.dart';
import '../models/transaction.dart' as models;
import '../models/employee.dart';
import '../models/account.dart';

class LocalDatabase {
  static Database? _database;

  Future<Database> get database async {
    if (_database != null) return _database!;
    _database = await initDatabase();
    return _database!;
  }

  Future<Database> initDatabase() async {
    String path = join(await getDatabasesPath(), 'ledger_local.db');
    return await openDatabase(
      path,
      version: 2,
      onUpgrade: (Database db, int oldVersion, int newVersion) async {
        if (oldVersion < 2) {
          await db.execute('ALTER TABLE accounts ADD COLUMN startDate TEXT');
          await db.execute('ALTER TABLE accounts ADD COLUMN endDate TEXT');
          await db.execute('ALTER TABLE accounts ADD COLUMN projectStatus TEXT');
        }
      },
      onCreate: (Database db, int version) async {
        // Create transactions table
        await db.execute('''
          CREATE TABLE transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            serverId INTEGER,
            amount REAL NOT NULL,
            description TEXT,
            category TEXT NOT NULL,
            type TEXT NOT NULL,
            date TEXT NOT NULL,
            accountId INTEGER NOT NULL,
            paymentMode TEXT,
            synced INTEGER DEFAULT 0,
            createdAt TEXT NOT NULL
          )
        ''');

        // Create employees table
        await db.execute('''
          CREATE TABLE employees (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            serverId INTEGER,
            name TEXT NOT NULL,
            etype TEXT,
            salary REAL,
            status TEXT NOT NULL,
            synced INTEGER DEFAULT 0
          )
        ''');

        // Create accounts table
        await db.execute('''
          CREATE TABLE accounts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            serverId INTEGER,
            name TEXT NOT NULL,
            type TEXT NOT NULL,
            budget REAL NOT NULL,
            startDate TEXT,
            endDate TEXT,
            projectStatus TEXT,
            synced INTEGER DEFAULT 0
          )
        ''');

        // Create sync_queue table for pending operations
        await db.execute('''
          CREATE TABLE sync_queue (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            entityType TEXT NOT NULL,
            entityId INTEGER NOT NULL,
            operation TEXT NOT NULL,
            data TEXT NOT NULL,
            createdAt TEXT NOT NULL
          )
        ''');
      },
    );
  }

  // TRANSACTIONS
  Future<List<models.Transaction>> getLocalTransactions() async {
    final db = await database;
    final List<Map<String, dynamic>> maps = await db.query(
      'transactions',
      orderBy: 'date DESC',
    );
    return List.generate(maps.length, (i) {
      return models.Transaction(
        id: maps[i]['serverId'] ?? maps[i]['id'],
        amount: maps[i]['amount'],
        description: maps[i]['description'],
        category: maps[i]['category'],
        type: maps[i]['type'],
        date: DateTime.parse(maps[i]['date']),
        accountId: maps[i]['accountId'],
        paymentMode: maps[i]['paymentMode'],
        companyId: maps[i]['companyId'] ?? 1,
        createdAt: DateTime.parse(maps[i]['createdAt'] ?? DateTime.now().toIso8601String()),
        updatedAt: DateTime.now(),
      );
    });
  }

  Future<int> insertTransaction(models.Transaction transaction) async {
    final db = await database;
    return await db.insert('transactions', {
      'amount': transaction.amount,
      'description': transaction.description,
      'category': transaction.category,
      'type': transaction.type,
      'date': transaction.date.toIso8601String().split('T')[0], // Convert DateTime to YYYY-MM-DD string
      'accountId': transaction.accountId,
      'paymentMode': transaction.paymentMode,
      'synced': 0,
      'createdAt': DateTime.now().toIso8601String(),
    });
  }

  Future<void> markTransactionSynced(int localId, int serverId) async {
    final db = await database;
    await db.update(
      'transactions',
      {'synced': 1, 'serverId': serverId},
      where: 'id = ?',
      whereArgs: [localId],
    );
  }

  Future<void> updateTransaction(int id, models.Transaction transaction) async {
    final db = await database;
    await db.update(
      'transactions',
      {
        'amount': transaction.amount,
        'description': transaction.description,
        'category': transaction.category,
        'type': transaction.type,
        'date': transaction.date.toIso8601String().split('T')[0],
        'accountId': transaction.accountId,
        'paymentMode': transaction.paymentMode,
        'synced': 0, // Mark as unsynced
      },
      where: 'id = ?',
      whereArgs: [id],
    );
  }

  Future<void> deleteTransaction(int id) async {
    final db = await database;
    await db.delete(
      'transactions',
      where: 'id = ?',
      whereArgs: [id],
    );
  }

  Future<List<Map<String, dynamic>>> getUnsyncedTransactions() async {
    final db = await database;
    return await db.query(
      'transactions',
      where: 'synced = ?',
      whereArgs: [0],
    );
  }

  // EMPLOYEES
  Future<List<Employee>> getLocalEmployees() async {
    final db = await database;
    final List<Map<String, dynamic>> maps = await db.query('employees');
    return List.generate(maps.length, (i) {
      return Employee(
        id: maps[i]['serverId'] ?? maps[i]['id'],
        name: maps[i]['name'],
        etype: maps[i]['etype'],
        salary: maps[i]['salary'],
        status: maps[i]['status'],
        createdAt: DateTime.now(),
        updatedAt: DateTime.now(),
      );
    });
  }

  Future<int> insertEmployee(Employee employee) async {
    final db = await database;
    return await db.insert('employees', {
      'name': employee.name,
      'etype': employee.etype,
      'salary': employee.salary,
      'status': employee.status,
      'synced': 0,
    });
  }

  // ACCOUNTS
  Future<List<Account>> getLocalAccounts() async {
    final db = await database;
    final List<Map<String, dynamic>> maps = await db.query('accounts');
    return List.generate(maps.length, (i) {
      return Account(
        id: maps[i]['serverId'] ?? maps[i]['id'],
        name: maps[i]['name'],
        type: maps[i]['type'],
        budget: maps[i]['budget'],
        startDate: maps[i]['startDate'] != null ? DateTime.tryParse(maps[i]['startDate']) : null,
        endDate: maps[i]['endDate'] != null ? DateTime.tryParse(maps[i]['endDate']) : null,
        projectStatus: maps[i]['projectStatus'] ?? 'Yet to start',
        companyId: 1,
        createdAt: DateTime.now(),
        updatedAt: DateTime.now(),
      );
    });
  }

  Future<int> insertAccount(Account account) async {
    final db = await database;
    return await db.insert('accounts', {
      'name': account.name,
      'type': account.type,
      'budget': account.budget,
      'synced': 0,
    });
  }

  // SYNC OPERATIONS
  Future<void> clearAllData() async {
    final db = await database;
    await db.delete('transactions');
    await db.delete('employees');
    await db.delete('accounts');
  }

  Future<void> saveServerData(List<models.Transaction> transactions, 
      List<Employee> employees, List<Account> accounts) async {
    final db = await database;
    
    // Clear and insert fresh data from server
    await db.delete('transactions', where: 'synced = ?', whereArgs: [1]);
    await db.delete('employees', where: 'synced = ?', whereArgs: [1]);
    await db.delete('accounts', where: 'synced = ?', whereArgs: [1]);

    for (var transaction in transactions) {
      await db.insert('transactions', {
        'serverId': transaction.id,
        'amount': transaction.amount,
        'description': transaction.description,
        'category': transaction.category,
        'type': transaction.type,
        'date': transaction.date.toIso8601String(),
        'accountId': transaction.accountId,
        'paymentMode': transaction.paymentMode,
        'synced': 1,
        'createdAt': DateTime.now().toIso8601String(),
      });
    }

    for (var employee in employees) {
      await db.insert('employees', {
        'serverId': employee.id,
        'name': employee.name,
        'etype': employee.etype,
        'salary': employee.salary,
        'status': employee.status,
        'synced': 1,
      });
    }

    for (var account in accounts) {
      await db.insert('accounts', {
        'serverId': account.id,
        'name': account.name,
        'type': account.type,
        'budget': account.budget,
        'startDate': account.startDate?.toIso8601String(),
        'endDate': account.endDate?.toIso8601String(),
        'projectStatus': account.projectStatus,
        'synced': 1,
      });
    }
  }
}
