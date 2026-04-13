-- ============================================================
--  redBus Clone — Sample Seed Data
--  This script inserts sample data to test the relationships 
--  and features of the database.
-- ============================================================

SET FOREIGN_KEY_CHECKS = 0;

-- 1. SEED USERS (Passwords should ideally be hashed e.g., bcrypt. Using a dummy hash here)
-- Using role_id from the default roles (1=superadmin, 2=admin, 3=operator, 4=customer)

-- dummyhash123 md5 value 5c593567ef495b3e004b1b9526718f13
INSERT INTO users (id, role_id, name, email, phone, password_hash, is_verified, status) VALUES
(1, 1, 'System Admin', 'admin@redbus-clone.com', '9999999999', MD5('5c593567ef495b3e004b1b9526718f13'), 1, 'active'),
(2, 3, 'Ramesh Operator', 'ramesh@vrl.com', '9888888888', MD5('5c593567ef495b3e004b1b9526718f13'), 1, 'active'),
(3, 3, 'Suresh Operator', 'suresh@srs.com', '9777777777', MD5('5c593567ef495b3e004b1b9526718f13'), 1, 'active'),
(4, 4, 'Alice Customer', 'alice@customer.com', '9666666666', MD5('5c593567ef495b3e004b1b9526718f13'), 1, 'active'),
(5, 4, 'Bob Customer', 'bob@customer.com', '9555555555', MD5('5c593567ef495b3e004b1b9526718f13'), 1, 'active');

-- 2. SEED OPERATORS
INSERT INTO operators (id, name, contact_email, contact_phone, address, city, state, gst_number, rating, total_reviews, status) VALUES
(1, 'VRL Travels', 'contact@vrl.com', '1800123456', '123 VRL Hub Road', 'Bengaluru', 'Karnataka', '29ABCDE1234F1Z5', 4.5, 120, 'active'),
(2, 'SRS Travels', 'contact@srs.com', '1800654321', '456 SRS Complex', 'Mumbai', 'Maharashtra', '27XYZCD5678F1Z5', 4.2, 85, 'active');

-- 3. SEED BUSES
-- Operator 1 (VRL) gets 2 buses, Operator 2 (SRS) gets 1 bus
INSERT INTO buses (id, operator_id, registration_no, bus_type, total_seats, amenities, manufacture_year, status) VALUES
(1, 1, 'KA01AB1234', 'AC_SLEEPER', 30, '["wifi", "water_bottle", "blanket"]', 2023, 'active'),
(2, 1, 'KA01AB5678', 'VOLVO', 40, '["wifi", "water_bottle", "charging_port"]', 2022, 'active'),
(3, 2, 'MH01CD1234', 'NON_AC_SLEEPER', 30, '["water_bottle", "reading_light"]', 2021, 'active');

-- 3.4 SEED MASTER_STATE
INSERT INTO master_state (id, name) VALUES
(1, 'Karnataka'),
(2, 'Maharashtra'),
(3, 'Telangana');

-- 3.5 SEED MASTER_CITY
INSERT INTO master_city (id, state_id, name) VALUES
(1, 1, 'Bengaluru'),
(2, 2, 'Mumbai'),
(3, 3, 'Hyderabad'),
(4, 2, 'Pune');

-- 4. SEED ROUTES
INSERT INTO routes (id, operator_id, origin_city_id, destination_city_id, distance_km, duration_minutes, is_popular) VALUES
(1, 1, 1, 2, 980.5, 840, 1),
(2, 1, 1, 3, 570.0, 480, 1),
(3, 2, 2, 4, 150.0, 180, 1);

-- 5. SEED SCHEDULES
INSERT INTO schedules (id, bus_id, route_id, departure_at, arrival_at, base_fare, available_seats, status) VALUES
(1, 1, 1, '2026-05-01 20:00:00', '2026-05-02 10:00:00', 1500.00, 30, 'scheduled'),
(2, 2, 2, '2026-05-01 22:00:00', '2026-05-02 06:00:00', 1200.00, 40, 'scheduled'),
(3, 3, 3, '2026-05-02 08:00:00', '2026-05-02 11:00:00', 500.00, 30, 'scheduled');

-- 6. SEED SEATS 
-- Just seeding a row of seats for testing purposes to avoid a massive file. 
-- In reality, a script would generate all 30/40 seats dynamically.
INSERT INTO seats (id, schedule_id, seat_number, seat_type, deck, price, status) VALUES
(1, 1, 'L1', 'LOWER', 'LOWER_DECK', 1500.00, 'available'),
(2, 1, 'L2', 'LOWER', 'LOWER_DECK', 1500.00, 'available'),
(3, 1, 'U1', 'UPPER', 'UPPER_DECK', 1400.00, 'available'),
(4, 2, 'W1', 'WINDOW', 'LOWER_DECK', 1200.00, 'available'),
(5, 2, 'A1', 'AISLE', 'LOWER_DECK', 1200.00, 'available'),
(6, 3, 'L1', 'LOWER', 'LOWER_DECK', 500.00, 'available');

-- 7. SEED COUPONS
INSERT INTO coupons (id, code, description, discount_type, discount_value, min_booking_amount, max_discount, usage_limit, per_user_limit, valid_from, valid_until, status, created_by) VALUES
(1, 'WELCOME50', 'Flat Rs. 50 off for new users', 'flat', 50.00, 500.00, NULL, 1000, 1, '2026-01-01', '2026-12-31', 'active', 1),
(2, 'FESTIVE10', '10% off on all routes', 'percentage', 10.00, 1000.00, 200.00, 500, 2, '2026-01-01', '2026-12-31', 'active', 1);

-- ============================================================
-- SIMULATING A COMPLETED BOOKING FLOW
-- ============================================================

-- A. Create a Booking for Alice
INSERT INTO bookings (id, user_id, pnr, status, total_amount, discount_amount, payable_amount, is_flexi, boarding_point, dropping_point) VALUES
(1, 4, 'RB1234567890', 'confirmed', 1500.00, 50.00, 1450.00, 0, 'Madiwala (BLR)', 'Andheri (MUM)');

-- B. Update seat to booked (triggers handles available_seats decrements in real app, but we manually update for seed integrity initially)
UPDATE seats SET status = 'booked' WHERE id = 1;

-- C. Add Passenger Details
INSERT INTO booking_passengers (id, booking_id, seat_id, name, age, gender, id_type, id_number) VALUES
(1, 1, 1, 'Alice Customer', 28, 'female', 'aadhaar', '1234-5678-9012');

-- D. Add Payment Record
INSERT INTO payments (id, booking_id, payment_method, status, amount, transaction_ref, paid_at) VALUES
(1, 1, 'UPI', 'success', 1450.00, 'UPI987654321', CURRENT_TIMESTAMP);

-- E. Add Coupon Usage
INSERT INTO coupon_usages (id, coupon_id, booking_id, user_id, discount_applied) VALUES
(1, 1, 1, 4, 50.00);

-- F. Add Review for the Journey
INSERT INTO reviews (id, user_id, booking_id, schedule_id, rating, comment, status) VALUES
(1, 4, 1, 1, 5, 'Amazing journey! The bus was perfectly on time and clean.', 'approved');

-- ============================================================
-- WALLET SEEDING
-- ============================================================

-- Initialize Wallets for customers
INSERT INTO wallets (id, user_id, balance) VALUES
(1, 4, 500.00),
(2, 5, 0.00);

-- Add Wallet Transaction for Alice's topup
INSERT INTO wallet_transactions (id, wallet_id, user_id, type, amount, balance_after, source, description) VALUES
(1, 1, 4, 'credit', 500.00, 500.00, 'topup', 'Wallet recharge via NetBanking');

SET FOREIGN_KEY_CHECKS = 1;
