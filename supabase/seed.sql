-- Clear existing data (for re-seeding)
TRUNCATE employees, tasks, attendance, payments CASCADE;

-- Insert sample employees
INSERT INTO employees (id, name, contact, skill, payment_rate, status) VALUES
  ('550e8400-e29b-41d4-a716-446655440001', 'John Smith', '555-0101', 'carpenter', 35.00, 'active'),
  ('550e8400-e29b-41d4-a716-446655440002', 'Mike Johnson', '555-0102', 'carpenter', 32.00, 'active'),
  ('550e8400-e29b-41d4-a716-446655440003', 'David Brown', '555-0103', 'helper', 20.00, 'active'),
  ('550e8400-e29b-41d4-a716-446655440004', 'Robert Wilson', '555-0104', 'helper', 18.00, 'active'),
  ('550e8400-e29b-41d4-a716-446655440005', 'James Davis', '555-0105', 'carpenter', 38.00, 'active'),
  ('550e8400-e29b-41d4-a716-446655440006', 'Chris Martinez', '555-0106', 'helper', 22.00, 'active');

-- Insert sample tasks
INSERT INTO tasks (title, description, employee_id, project_name, due_date, status, started_at, completed_at) VALUES
  ('Install kitchen cabinets', 'Install upper and lower cabinets in kitchen', '550e8400-e29b-41d4-a716-446655440001', 'Smith Residence', CURRENT_DATE + INTERVAL '2 days', 'pending', NULL, NULL),
  ('Frame basement walls', 'Frame walls for basement renovation', '550e8400-e29b-41d4-a716-446655440002', 'Johnson House', CURRENT_DATE + INTERVAL '3 days', 'pending', NULL, NULL),
  ('Install door trim', 'Install trim around all doors on first floor', '550e8400-e29b-41d4-a716-446655440001', 'Davis Building', CURRENT_DATE + INTERVAL '1 day', 'in_progress', CURRENT_TIMESTAMP - INTERVAL '2 hours', NULL),
  ('Sand and prep surfaces', 'Prepare surfaces for painting', '550e8400-e29b-41d4-a716-446655440003', 'Smith Residence', CURRENT_DATE, 'in_progress', CURRENT_TIMESTAMP - INTERVAL '1 hour', NULL),
  ('Build deck frame', 'Construct deck frame for back patio', '550e8400-e29b-41d4-a716-446655440005', 'Williams Estate', CURRENT_DATE + INTERVAL '5 days', 'pending', NULL, NULL),
  ('Install hardwood flooring', 'Install oak hardwood in living room', '550e8400-e29b-41d4-a716-446655440002', 'Anderson Home', CURRENT_DATE - INTERVAL '1 day', 'completed', CURRENT_TIMESTAMP - INTERVAL '2 days', CURRENT_TIMESTAMP - INTERVAL '1 day'),
  ('Assist with cabinet installation', 'Help with kitchen cabinet project', '550e8400-e29b-41d4-a716-446655440004', 'Smith Residence', CURRENT_DATE + INTERVAL '2 days', 'pending', NULL, NULL),
  ('Clean job site', 'Daily cleanup of construction site', '550e8400-e29b-41d4-a716-446655440006', 'Johnson House', CURRENT_DATE, 'completed', CURRENT_TIMESTAMP - INTERVAL '3 hours', CURRENT_TIMESTAMP - INTERVAL '1 hour');

-- Insert sample attendance records
INSERT INTO attendance (employee_id, date, punch_in, punch_out, hours_worked) VALUES
  ('550e8400-e29b-41d4-a716-446655440001', CURRENT_DATE - INTERVAL '1 day', CURRENT_TIMESTAMP - INTERVAL '33 hours', CURRENT_TIMESTAMP - INTERVAL '25 hours', 8.0),
  ('550e8400-e29b-41d4-a716-446655440001', CURRENT_DATE, CURRENT_TIMESTAMP - INTERVAL '4 hours', NULL, NULL),
  ('550e8400-e29b-41d4-a716-446655440002', CURRENT_DATE - INTERVAL '1 day', CURRENT_TIMESTAMP - INTERVAL '32 hours', CURRENT_TIMESTAMP - INTERVAL '24 hours', 8.0),
  ('550e8400-e29b-41d4-a716-446655440003', CURRENT_DATE - INTERVAL '1 day', CURRENT_TIMESTAMP - INTERVAL '33 hours', CURRENT_TIMESTAMP - INTERVAL '24 hours', 9.0),
  ('550e8400-e29b-41d4-a716-446655440003', CURRENT_DATE, CURRENT_TIMESTAMP - INTERVAL '3 hours', NULL, NULL),
  ('550e8400-e29b-41d4-a716-446655440004', CURRENT_DATE - INTERVAL '1 day', CURRENT_TIMESTAMP - INTERVAL '32 hours', CURRENT_TIMESTAMP - INTERVAL '24 hours', 8.0),
  ('550e8400-e29b-41d4-a716-446655440005', CURRENT_DATE - INTERVAL '2 days', CURRENT_TIMESTAMP - INTERVAL '56 hours', CURRENT_TIMESTAMP - INTERVAL '48 hours', 8.0),
  ('550e8400-e29b-41d4-a716-446655440005', CURRENT_DATE - INTERVAL '1 day', CURRENT_TIMESTAMP - INTERVAL '32 hours', CURRENT_TIMESTAMP - INTERVAL '23 hours', 9.0),
  ('550e8400-e29b-41d4-a716-446655440006', CURRENT_DATE, CURRENT_TIMESTAMP - INTERVAL '5 hours', CURRENT_TIMESTAMP - INTERVAL '1 hour', 4.0);

-- Insert sample payment records
INSERT INTO payments (employee_id, amount, payment_date, period_start, period_end, hours_worked, notes, status) VALUES
  ('550e8400-e29b-41d4-a716-446655440001', 1400.00, CURRENT_DATE - INTERVAL '7 days', CURRENT_DATE - INTERVAL '14 days', CURRENT_DATE - INTERVAL '7 days', 40.0, 'Weekly payment', 'paid'),
  ('550e8400-e29b-41d4-a716-446655440002', 1280.00, CURRENT_DATE - INTERVAL '7 days', CURRENT_DATE - INTERVAL '14 days', CURRENT_DATE - INTERVAL '7 days', 40.0, 'Weekly payment', 'paid'),
  ('550e8400-e29b-41d4-a716-446655440003', 800.00, CURRENT_DATE - INTERVAL '7 days', CURRENT_DATE - INTERVAL '14 days', CURRENT_DATE - INTERVAL '7 days', 40.0, 'Weekly payment', 'paid'),
  ('550e8400-e29b-41d4-a716-446655440004', 720.00, CURRENT_DATE - INTERVAL '7 days', CURRENT_DATE - INTERVAL '14 days', CURRENT_DATE - INTERVAL '7 days', 40.0, 'Weekly payment', 'paid'),
  ('550e8400-e29b-41d4-a716-446655440001', 1400.00, CURRENT_DATE, CURRENT_DATE - INTERVAL '7 days', CURRENT_DATE, 40.0, 'Weekly payment - current period', 'pending'),
  ('550e8400-e29b-41d4-a716-446655440002', 1280.00, CURRENT_DATE, CURRENT_DATE - INTERVAL '7 days', CURRENT_DATE, 40.0, 'Weekly payment - current period', 'pending'),
  ('550e8400-e29b-41d4-a716-446655440005', 1520.00, CURRENT_DATE, CURRENT_DATE - INTERVAL '7 days', CURRENT_DATE, 40.0, 'Weekly payment - current period', 'pending');
