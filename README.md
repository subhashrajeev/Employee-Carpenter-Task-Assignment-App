# Employee Task Assignment App

A comprehensive task management system designed for carpenter teams and construction workers. This application enables managers to assign tasks, track attendance, and manage payments, while providing employees with a mobile-friendly interface to manage their daily work.

## Features

### Manager Dashboard
- **Employee Management**
  - Add, edit, and manage employee profiles
  - Track employee skills (Carpenter/Helper)
  - Set individual payment rates
  - Activate/deactivate employees

- **Task Assignment**
  - Create and assign tasks to employees
  - Set due dates and project associations
  - Track task status (Pending, In Progress, Completed)
  - View task completion photos
  - Real-time task updates

- **Attendance Tracking**
  - View daily attendance records
  - Monitor punch-in/punch-out times
  - Calculate total hours worked
  - See which employees are present

- **Payment Management**
  - Generate weekly payment reports automatically
  - Track pending and paid payments
  - Calculate earnings based on hours worked
  - Export payment data to CSV
  - Manual payment record creation

### Employee Mobile App
- **Task Management**
  - View assigned tasks
  - Start tasks with one tap
  - Mark tasks as completed
  - Upload photo proof of completion
  - Real-time task synchronization

- **Attendance System**
  - Easy punch-in/punch-out
  - View current work hours
  - See recent attendance history
  - Track estimated earnings

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: TailwindCSS
- **Backend**: Supabase (PostgreSQL)
- **Storage**: Supabase Storage (for task photos)
- **Icons**: Lucide React
- **Date Handling**: date-fns

## Prerequisites

- Node.js 18+ and npm
- A Supabase account and project

## Setup Instructions

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Employee-Carpenter-Task-Assignment-App
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Project Settings > API to get your credentials
3. Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

4. Update `.env.local` with your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Set Up the Database

1. Go to your Supabase project's SQL Editor
2. Run the migration script from `supabase/migrations/20240101000000_initial_schema.sql`
3. This will create all necessary tables and set up Row Level Security policies

### 5. Create Storage Bucket

1. Go to Storage in your Supabase dashboard
2. The migration script should have created the `task-photos` bucket
3. If not, create a new public bucket named `task-photos`

### 6. Seed the Database (Optional)

To populate the database with sample data:

1. Go to the SQL Editor in Supabase
2. Run the seed script from `supabase/seed.sql`
3. This will create sample employees, tasks, attendance records, and payments

### 7. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
├── app/
│   ├── employee/          # Employee mobile app
│   ├── manager/           # Manager dashboard
│   ├── api/               # API routes
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/
│   ├── employee/          # Employee app components
│   │   ├── AttendanceCard.tsx
│   │   ├── EmployeeSelector.tsx
│   │   └── TasksList.tsx
│   └── manager/           # Manager dashboard components
│       ├── AttendanceTab.tsx
│       ├── EmployeesTab.tsx
│       ├── PaymentsTab.tsx
│       └── TasksTab.tsx
├── lib/
│   ├── supabase/          # Supabase clients
│   │   ├── client.ts      # Browser client
│   │   └── server.ts      # Server client
│   └── types/
│       └── database.types.ts  # TypeScript database types
├── supabase/
│   ├── migrations/        # Database migrations
│   └── seed.sql           # Sample data
└── utils/                 # Utility functions
```

## Usage Guide

### For Managers

1. **Access Manager Dashboard**
   - Navigate to `/manager` or click "Manager Dashboard" from the home page
   - Use the tabs to switch between different sections

2. **Add Employees**
   - Go to the "Employees" tab
   - Click "Add Employee"
   - Fill in employee details (name, contact, skill level, payment rate)
   - Click "Add Employee" to save

3. **Assign Tasks**
   - Go to the "Tasks" tab
   - Click "Assign Task"
   - Fill in task details and select an employee
   - Set the due date and project name
   - Click "Assign Task"

4. **Track Attendance**
   - Go to the "Attendance" tab
   - Select a date to view attendance records
   - See who punched in/out and total hours worked

5. **Generate Payment Reports**
   - Go to the "Payments" tab
   - Click "Generate Weekly Report" to automatically calculate payments
   - Review pending payments
   - Mark payments as paid
   - Export to CSV for payroll processing

### For Employees

1. **Select Your Profile**
   - Navigate to `/employee` or click "Employee App" from the home page
   - Select your name from the list

2. **Manage Tasks**
   - View all assigned tasks
   - Click "Start Task" when you begin working
   - Upload a photo when the task is in progress
   - Click "Complete" when finished

3. **Track Attendance**
   - Switch to the "Attendance" tab
   - Click "Punch In" when you start work
   - The app will track your hours automatically
   - Click "Punch Out" when you finish work
   - View your recent attendance and estimated earnings

## Database Schema

### employees
- `id`: UUID (Primary Key)
- `name`: Text
- `contact`: Text
- `skill`: Enum ('carpenter', 'helper')
- `payment_rate`: Decimal
- `status`: Enum ('active', 'inactive')
- `created_at`: Timestamp

### tasks
- `id`: UUID (Primary Key)
- `title`: Text
- `description`: Text
- `employee_id`: UUID (Foreign Key)
- `project_name`: Text
- `due_date`: Date
- `status`: Enum ('pending', 'in_progress', 'completed')
- `started_at`: Timestamp
- `completed_at`: Timestamp
- `photo_url`: Text
- `created_at`: Timestamp

### attendance
- `id`: UUID (Primary Key)
- `employee_id`: UUID (Foreign Key)
- `date`: Date
- `punch_in`: Timestamp
- `punch_out`: Timestamp
- `hours_worked`: Decimal
- `created_at`: Timestamp

### payments
- `id`: UUID (Primary Key)
- `employee_id`: UUID (Foreign Key)
- `amount`: Decimal
- `payment_date`: Date
- `period_start`: Date
- `period_end`: Date
- `hours_worked`: Decimal
- `notes`: Text
- `status`: Enum ('pending', 'paid')
- `created_at`: Timestamp

## Features Highlight

### Real-time Updates
The employee app uses Supabase's real-time subscriptions to automatically update when:
- New tasks are assigned
- Task status changes
- Attendance records are updated

### Photo Upload
Employees can upload photos directly from their phones using the camera capture feature. Photos are stored in Supabase Storage and linked to tasks.

### Automatic Payment Calculation
The weekly payment report automatically:
- Calculates total hours worked per employee
- Multiplies by their payment rate
- Creates payment records for review
- Only includes employees with recorded hours

### Mobile-First Design
The employee app is optimized for mobile devices with:
- Large touch targets
- Responsive layout
- Camera integration
- Simplified navigation

## Development

### Build for Production

```bash
npm run build
npm start
```

### Type Checking

```bash
npx tsc --noEmit
```

### Linting

```bash
npm run lint
```

## Security Considerations

**Important**: This demo application uses permissive Row Level Security (RLS) policies for ease of setup. In a production environment, you should:

1. Implement proper authentication
2. Add user roles and permissions
3. Restrict RLS policies based on user identity
4. Add API rate limiting
5. Enable HTTPS
6. Validate and sanitize all inputs
7. Implement proper error handling

## Future Enhancements

Potential features to add:
- User authentication and authorization
- Multi-company/team support
- Advanced reporting and analytics
- Email/SMS notifications
- Mobile app using React Native
- Offline support with sync
- Time-off requests
- Equipment tracking
- Material ordering

## Troubleshooting

### Common Issues

1. **Database connection errors**
   - Verify your Supabase URL and anon key in `.env.local`
   - Check if your Supabase project is running

2. **Photo upload fails**
   - Ensure the `task-photos` storage bucket exists
   - Check bucket policies allow public uploads
   - Verify file size limits

3. **Real-time updates not working**
   - Ensure Supabase Realtime is enabled for your tables
   - Check browser console for subscription errors

## License

ISC

## Support

For issues and questions, please open an issue in the repository.
