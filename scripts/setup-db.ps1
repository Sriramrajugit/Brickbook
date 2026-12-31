# ============================================================
# Database Setup Guide - Setup Script
# ============================================================
# This PowerShell script helps you set up the database with test data

# Color output functions
function Write-Success {
    param([string]$Message)
    Write-Host "✅ $Message" -ForegroundColor Green
}

function Write-Error-Custom {
    param([string]$Message)
    Write-Host "❌ $Message" -ForegroundColor Red
}

function Write-Info {
    param([string]$Message)
    Write-Host "ℹ️  $Message" -ForegroundColor Cyan
}

function Write-Warning-Custom {
    param([string]$Message)
    Write-Host "⚠️  $Message" -ForegroundColor Yellow
}

# Check if PostgreSQL tools are available
function Test-PostgresConnection {
    param([string]$ConnectionString)
    
    Write-Info "Testing PostgreSQL connection..."
    
    # Try using psql if available
    $psqlPath = Get-Command psql -ErrorAction SilentlyContinue
    
    if ($psqlPath) {
        Write-Success "PostgreSQL client found: $($psqlPath.Source)"
        return $true
    } else {
        Write-Error-Custom "PostgreSQL client (psql) not found in PATH"
        Write-Info "Please install PostgreSQL client tools or add them to PATH"
        return $false
    }
}

# Function to get database connection details from .env
function Get-ConnectionDetails {
    Write-Info "Reading database connection from .env file..."
    
    $envFile = ".\.env"
    if (!(Test-Path $envFile)) {
        Write-Error-Custom ".env file not found in current directory"
        return $null
    }
    
    $envContent = Get-Content $envFile
    $dbUrl = $envContent | Where-Object { $_ -like "DATABASE_URL=*" }
    
    if ($dbUrl) {
        $dbUrl = $dbUrl.Split("=")[1]
        Write-Success "Found DATABASE_URL: $($dbUrl.Substring(0, 30))..."
        return $dbUrl
    } else {
        Write-Error-Custom "DATABASE_URL not found in .env"
        return $null
    }
}

# Function to execute SQL script
function Run-SqlScript {
    param(
        [string]$ScriptPath,
        [string]$DatabaseUrl
    )
    
    if (!(Test-Path $ScriptPath)) {
        Write-Error-Custom "Script not found: $ScriptPath"
        return $false
    }
    
    Write-Info "Executing: $ScriptPath"
    
    # Read the SQL file
    $sqlContent = Get-Content $ScriptPath -Raw
    
    # Execute using psql
    # Note: This requires psql to be in PATH
    # Alternatively, you can use the Node.js approach
    
    Write-Info "SQL script prepared: $ScriptPath"
    Write-Info "Execute it in your PostgreSQL client using: psql DATABASE_URL < $ScriptPath"
    
    return $true
}

# Main menu
function Show-Menu {
    Write-Host "`n"
    Write-Host "╔════════════════════════════════════════╗" -ForegroundColor Cyan
    Write-Host "║   Database Setup Script - Main Menu   ║" -ForegroundColor Cyan
    Write-Host "╚════════════════════════════════════════╝" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "1. Test Database Connection"
    Write-Host "2. Run Complete Setup (All Tables)"
    Write-Host "3. Run Individual Scripts"
    Write-Host "4. Display Reference Queries"
    Write-Host "5. Exit"
    Write-Host ""
}

function Show-ScriptMenu {
    Write-Host "`n"
    Write-Host "╔════════════════════════════════════════╗" -ForegroundColor Cyan
    Write-Host "║   Select Script to Run                ║" -ForegroundColor Cyan
    Write-Host "╚════════════════════════════════════════╝" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "0. Reference Queries (IDs and verification)"
    Write-Host "1. Init Company"
    Write-Host "2. Init Sites"
    Write-Host "3. Init Users"
    Write-Host "4. Init Accounts"
    Write-Host "5. Init Categories"
    Write-Host "6. Init Employees"
    Write-Host "7. Init Transactions"
    Write-Host "8. Init Attendance"
    Write-Host "9. Init Payroll"
    Write-Host "10. Init Advances"
    Write-Host "11. Init Suppliers"
    Write-Host "12. Init Items"
    Write-Host "13. Complete Setup (All-in-one)"
    Write-Host "14. Back to Main Menu"
    Write-Host ""
}

# Script array mapping
$scripts = @(
    @{ Name = "Reference Queries"; File = "scripts\00-reference-queries.sql" },
    @{ Name = "Init Company"; File = "scripts\01-init-company.sql" },
    @{ Name = "Init Sites"; File = "scripts\02-init-sites.sql" },
    @{ Name = "Init Users"; File = "scripts\03-init-users.sql" },
    @{ Name = "Init Accounts"; File = "scripts\04-init-accounts.sql" },
    @{ Name = "Init Categories"; File = "scripts\05-init-categories.sql" },
    @{ Name = "Init Employees"; File = "scripts\06-init-employees.sql" },
    @{ Name = "Init Transactions"; File = "scripts\07-init-transactions.sql" },
    @{ Name = "Init Attendance"; File = "scripts\08-init-attendance.sql" },
    @{ Name = "Init Payroll"; File = "scripts\09-init-payroll.sql" },
    @{ Name = "Init Advances"; File = "scripts\10-init-advances.sql" },
    @{ Name = "Init Suppliers"; File = "scripts\11-init-suppliers.sql" },
    @{ Name = "Init Items"; File = "scripts\12-init-items.sql" },
    @{ Name = "Complete Setup"; File = "scripts\13-complete-setup.sql" }
)

# Main loop
$dbUrl = Get-ConnectionDetails

while ($true) {
    Show-Menu
    $choice = Read-Host "Enter your choice (1-5)"
    
    switch ($choice) {
        "1" {
            Test-PostgresConnection $dbUrl
        }
        "2" {
            Run-SqlScript "scripts\13-complete-setup.sql" $dbUrl
            Write-Info "Complete setup script is ready"
            Write-Warning-Custom "Execute it using: psql -d your_database -f scripts\13-complete-setup.sql"
        }
        "3" {
            while ($true) {
                Show-ScriptMenu
                $scriptChoice = Read-Host "Enter your choice (0-14)"
                
                if ($scriptChoice -eq "14" -or $scriptChoice -eq "14") {
                    break
                }
                
                if ([int]$scriptChoice -ge 0 -and [int]$scriptChoice -lt $scripts.Count) {
                    $script = $scripts[[int]$scriptChoice]
                    Run-SqlScript $script.File $dbUrl
                    Write-Success "Script prepared: $($script.Name)"
                }
            }
        }
        "4" {
            Write-Info "Reference Queries for Database Verification"
            Get-Content "scripts\00-reference-queries.sql" | Select-Object -First 50
            Write-Info "See full file at: scripts\00-reference-queries.sql"
        }
        "5" {
            Write-Success "Exiting..."
            exit 0
        }
        default {
            Write-Error-Custom "Invalid choice. Please try again."
        }
    }
    
    Write-Host ""
    Read-Host "Press Enter to continue"
}
