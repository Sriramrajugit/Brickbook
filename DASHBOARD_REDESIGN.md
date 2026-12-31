# Dashboard Redesign - Implementation Guide

## Overview
The dashboard has been redesigned with a comprehensive layout matching your design mockup. It now includes KPI cards, charts, project financial summary table, and a live right sidebar with key metrics.

## New Features

### 1. **KPI Cards (Top Row)**
Four key performance indicator cards displaying:
- **Total Budget**: Complete project budget allocation
- **Cash Available**: Available cash after expenses
- **Total Spent**: Total expenditure to date
- **Bills Pending**: Outstanding supplier bills

Each card includes:
- Descriptive icon
- Main value in formatted INR
- Supporting metric or context

### 2. **Analytics Charts**
Two responsive charts for financial analysis:

#### Expense Breakdown (Pie Chart)
- Shows expense distribution by category
- Color-coded segments
- Percentage labels
- Interactive tooltips showing INR values
- Categories sorted by value (highest first)

#### Cash Inflow vs. Site Spend (Bar Chart)
- Monthly comparison of cash inflow vs. site expenditure
- Side-by-side bar visualization
- Interactive legend and tooltips
- Shows trend over 6-month period

### 3. **Project Financial Summary Table**
Comprehensive table showing all accounts with:
- **Project Name**: Account name
- **Type**: General/Specific project type
- **Status**: Project status badge (In-progress, Finishing, etc.)
- **Budget Health**: Visual progress bar showing budget utilization
- **Budget**: Total allocated budget
- **Spent**: Amount spent to date
- **Balance**: Remaining budget
- **Quick Actions**: 
  - "+ Expense" button for quick expense entry
  - "Manage →" link to project details

### 4. **Site Selector Dropdown**
- Filter dashboard data by site
- Options: All Sites, Site 1, Site 2, etc.
- Dynamically filters all data: KPIs, charts, attendance, and table

### 5. **Right Sidebar Widgets**

#### Live Site Pulse
- Status indicator with animated pulse
- Quick site metrics:
  - System status
  - Number of active sites
  - Workers currently on-site

#### Today's Site Attendance
- Toggle between current site and all company attendance
- Shows present vs. total worker count
- Visual progress bar
- Breakdown by Labor/Supervisors
- "Mark Attendance" quick link

#### Needs Attention
- Yellow warning section for critical items
- **Supplier Bills**: Shows pending bills and vendors
- **Overdue Tasks**: Displays tasks past due date
- Color-coded sections (yellow for bills, orange for overdue)

#### My Work
- Quick access to pending tasks
- Checkbox interface for task completion
- "+ New" button to create tasks
- Shows pending task count

## Technical Implementation

### Dependencies Added
- **recharts** (v2.12.7): Used for all chart components

### File Changes
- `app/page.tsx`: Complete redesign of dashboard page
- `package.json`: Added recharts dependency

### Data Fetching
The dashboard fetches data from these API endpoints:
- `/api/accounts/summary`: Budget and financial summary
- `/api/transactions`: Expense breakdown and cash flow data
- `/api/attendance`: Today's attendance data
- `/api/my-work/tasks`: Pending tasks
- `/api/bills`: Pending supplier bills

### State Management
Uses React hooks for:
- `selectedSite`: Site filtering (default: 'all')
- `dashboardData`: Aggregated financial data
- `attendance`: Daily attendance stats
- `pendingTasks`: My Work tasks
- `supplierBills`: Pending bills
- `showAllAttendance`: Toggle between site and company-wide attendance

### Responsive Design
- Mobile-first approach
- Breakpoints:
  - `sm:`: Small screens (640px)
  - `lg:`: Large screens (1024px)
- Full responsive layout adapts to tablet and desktop

## Styling
- Uses Tailwind CSS v4 for all styling
- Color scheme:
  - Blue: Budget/positive indicators
  - Green: Cash available/positive trends
  - Red: Spent/expenses
  - Yellow: Warnings/pending items
  - Gray: Neutral elements

## Features by User Role
- **OWNER**: Full access to all dashboard features
- **SITE_MANAGER**: Sees only allocated site data (filtered automatically)
- **GUEST**: Read-only dashboard view

## Missing Data Handling
- Graceful fallbacks for missing data
- Loading states with spinner animation
- Empty state messages in table
- "No data available" messages in charts

## Performance Considerations
- Parallel API requests for data fetching
- Loading skeleton would be shown during data fetch
- Pagination handled server-side
- Responsive images and optimized chart rendering

## Future Enhancements
1. Add date range filter for custom periods
2. Export dashboard as PDF/Excel
3. Customize visible KPI cards
4. Add more advanced filtering options
5. Real-time data updates via WebSocket
6. Dashboard refresh button
7. Historical trend analysis
8. Comparison with previous periods

## Installation & Setup

### 1. Install Dependencies
```bash
npm install
# or
yarn install
```

### 2. No Database Migrations Needed
The dashboard uses existing data from current tables:
- accounts
- transactions
- attendance
- tasks (from my-work)
- partner_bills

### 3. Start Development Server
```bash
npm run dev
```

Access dashboard at: http://localhost:3000

### 4. Build for Production
```bash
npm run build
npm start
```

## Troubleshooting

### Charts Not Displaying
- Ensure recharts is installed: `npm install recharts`
- Check browser console for errors
- Verify data is being fetched from APIs

### Empty Dashboard
- Check that you have data in accounts and transactions
- Verify authentication is working
- Check API responses in browser network tab

### Styling Issues
- Clear .next cache: `npm run clean`
- Restart dev server
- Ensure Tailwind CSS is processing correctly

## Related Documentation
- `ADMIN_PANEL_GUIDE.md`: Customer/company management
- `AUTH-SETUP.md`: Authentication configuration
- `ER-DIAGRAM.md`: Database schema
- `PACKAGE_SELECTION_GUIDE.md`: Feature availability by package

## Notes
- The dashboard respects multi-tenancy (companyId filtering)
- Site managers see filtered data for their assigned site
- All currency values are formatted using `formatINR()` utility
- Responsive design tested on mobile, tablet, and desktop
