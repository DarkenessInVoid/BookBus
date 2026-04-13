-- ============================================================
--  redBus Clone — MySQL Database Schema (Final Version)
--  Modules: Bus Booking | Admin & Operators | Wallet & Payments
--           Offers & Coupons | Reviews & Ratings
--  Compatible: MySQL 5.7+ / MySQL 8.0+
--  Generated: 2026
-- using phpmyadmin with localhost xampp 
-- ============================================================
 
SET FOREIGN_KEY_CHECKS = 0;
SET SQL_MODE = 'STRICT_TRANS_TABLES,NO_ZERO_DATE,NO_ZERO_IN_DATE,ERROR_FOR_DIVISION_BY_ZERO';
 
-- ============================================================
--  MODULE 1: ROLES & USERS
-- ============================================================
 
CREATE TABLE IF NOT EXISTS roles (
  id          INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  name        VARCHAR(50)     NOT NULL,
  permissions JSON            NOT NULL DEFAULT ('[]'),
  created_at  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_role_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
 
-- Seed default roles
INSERT INTO roles (name, permissions) VALUES
  ('superadmin', '["*"]'),
  ('admin',      '["manage_operators","manage_coupons","manage_reviews","view_reports"]'),
  ('operator',   '["manage_buses","manage_routes","manage_schedules","view_bookings"]'),
  ('customer',   '["book_ticket","cancel_ticket","write_review","use_wallet"]');
 
-- ------------------------------------------------------------
 
CREATE TABLE IF NOT EXISTS users (
  id             INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  role_id        INT UNSIGNED    NOT NULL,
  name           VARCHAR(100)    NOT NULL,
  email          VARCHAR(150)    NOT NULL,
  phone          VARCHAR(15)     NOT NULL,
  password_hash  VARCHAR(255)    NOT NULL,
  profile_pic    VARCHAR(500)    NULL DEFAULT NULL,
  is_verified    TINYINT(1)      NOT NULL DEFAULT 0,
  status         ENUM('active','inactive','banned') NOT NULL DEFAULT 'active',
  last_login_at  TIMESTAMP       NULL DEFAULT NULL,
  created_at     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_user_email (email),
  UNIQUE KEY uq_user_phone (phone),
  KEY idx_user_role (role_id),
  CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
 
-- ============================================================
--  MODULE 2: OPERATORS & FLEET
-- ============================================================
 
CREATE TABLE IF NOT EXISTS operators (
  id             INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  name           VARCHAR(150)    NOT NULL,
  contact_email  VARCHAR(150)    NOT NULL,
  contact_phone  VARCHAR(15)     NOT NULL,
  address        TEXT            NULL DEFAULT NULL,
  city           VARCHAR(100)    NULL DEFAULT NULL,
  state          VARCHAR(100)    NULL DEFAULT NULL,
  gst_number     VARCHAR(20)     NULL DEFAULT NULL,
  logo_url       VARCHAR(500)    NULL DEFAULT NULL,
  rating         DECIMAL(3,2)    NOT NULL DEFAULT 0.00,
  total_reviews  INT UNSIGNED    NOT NULL DEFAULT 0,
  status         ENUM('active','inactive','suspended') NOT NULL DEFAULT 'active',
  created_at     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_operator_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
 
-- ------------------------------------------------------------
 
CREATE TABLE IF NOT EXISTS buses (
  id               INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  operator_id      INT UNSIGNED    NOT NULL,
  registration_no  VARCHAR(20)     NOT NULL,
  bus_type         ENUM('AC_SLEEPER','NON_AC_SLEEPER','AC_SEATER','NON_AC_SEATER','VOLVO','PRIMO') NOT NULL,
  total_seats      TINYINT UNSIGNED NOT NULL,
  amenities        JSON            NOT NULL DEFAULT ('[]'),
  manufacture_year YEAR            NULL DEFAULT NULL,
  status           ENUM('active','inactive','maintenance') NOT NULL DEFAULT 'active',
  created_at       TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_bus_reg (registration_no),
  KEY idx_bus_operator (operator_id),
  CONSTRAINT fk_buses_operator FOREIGN KEY (operator_id) REFERENCES operators(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
 
-- ============================================================
--  MODULE 3: LOCATIONS (MASTER STATE & MASTER CITY)
-- ============================================================
 
CREATE TABLE IF NOT EXISTS master_state (
  id          INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  name        VARCHAR(100)    NOT NULL,
  status      ENUM('active','inactive') NOT NULL DEFAULT 'active',
  PRIMARY KEY (id),
  UNIQUE KEY uq_state_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS master_city (
  id          INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  state_id    INT UNSIGNED    NOT NULL,
  name        VARCHAR(100)    NOT NULL,
  status      ENUM('active','inactive') NOT NULL DEFAULT 'active',
  PRIMARY KEY (id),
  UNIQUE KEY uq_city_name (name),
  KEY idx_city_state (state_id),
  CONSTRAINT fk_city_state FOREIGN KEY (state_id) REFERENCES master_state(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
 
-- ============================================================
--  MODULE 4: ROUTES & SCHEDULES
-- ============================================================
 
CREATE TABLE IF NOT EXISTS routes (
  id               INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  operator_id      INT UNSIGNED    NOT NULL,
  origin_city_id      INT UNSIGNED    NOT NULL,
  destination_city_id INT UNSIGNED    NOT NULL,
  distance_km      DECIMAL(8,2)    NULL DEFAULT NULL,
  duration_minutes SMALLINT UNSIGNED NULL DEFAULT NULL,
  is_popular       TINYINT(1)      NOT NULL DEFAULT 0,
  created_at       TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_route_od (origin_city_id, destination_city_id),
  KEY idx_route_operator (operator_id),
  CONSTRAINT fk_routes_operator FOREIGN KEY (operator_id) REFERENCES operators(id),
  CONSTRAINT fk_route_origin FOREIGN KEY (origin_city_id) REFERENCES master_city(id),
  CONSTRAINT fk_route_dest FOREIGN KEY (destination_city_id) REFERENCES master_city(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
 
-- ------------------------------------------------------------
 
CREATE TABLE IF NOT EXISTS schedules (
  id               INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  bus_id           INT UNSIGNED    NOT NULL,
  route_id         INT UNSIGNED    NOT NULL,
  departure_at     DATETIME        NOT NULL,
  arrival_at       DATETIME        NOT NULL,
  base_fare        DECIMAL(10,2)   NOT NULL,
  available_seats  TINYINT UNSIGNED NOT NULL DEFAULT 0,
  status           ENUM('scheduled','in_transit','completed','cancelled') NOT NULL DEFAULT 'scheduled',
  created_at       TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_schedule_departure (departure_at),
  KEY idx_schedule_bus (bus_id),
  KEY idx_schedule_route (route_id),
  CONSTRAINT fk_schedules_bus   FOREIGN KEY (bus_id)   REFERENCES buses(id),
  CONSTRAINT fk_schedules_route FOREIGN KEY (route_id) REFERENCES routes(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
 
-- ============================================================
--  MODULE 4: SEATS
-- ============================================================
 
CREATE TABLE IF NOT EXISTS seats (
  id           INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  schedule_id  INT UNSIGNED    NOT NULL,
  seat_number  VARCHAR(5)      NOT NULL,
  seat_type    ENUM('LOWER','UPPER','WINDOW','AISLE','LADIES') NOT NULL DEFAULT 'LOWER',
  deck         ENUM('LOWER_DECK','UPPER_DECK')                  NOT NULL DEFAULT 'LOWER_DECK',
  price        DECIMAL(10,2)   NOT NULL,
  status       ENUM('available','booked','blocked')              NOT NULL DEFAULT 'available',
  PRIMARY KEY (id),
  UNIQUE KEY uq_seat (schedule_id, seat_number),
  KEY idx_seat_status (schedule_id, status),
  CONSTRAINT fk_seats_schedule FOREIGN KEY (schedule_id) REFERENCES schedules(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
 
-- ============================================================
--  MODULE 5: BOOKINGS
-- ============================================================
 
CREATE TABLE IF NOT EXISTS bookings (
  id               INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  user_id          INT UNSIGNED    NOT NULL,
  pnr              VARCHAR(12)     NOT NULL,
  status           ENUM('pending','confirmed','cancelled','completed') NOT NULL DEFAULT 'pending',
  total_amount     DECIMAL(10,2)   NOT NULL,
  discount_amount  DECIMAL(10,2)   NOT NULL DEFAULT 0.00,
  payable_amount   DECIMAL(10,2)   NOT NULL,
  is_flexi         TINYINT(1)      NOT NULL DEFAULT 0,
  boarding_point   VARCHAR(200)    NULL DEFAULT NULL,
  dropping_point   VARCHAR(200)    NULL DEFAULT NULL,
  cancelled_at     TIMESTAMP       NULL DEFAULT NULL,
  cancellation_reason VARCHAR(255) NULL DEFAULT NULL,
  booked_at        TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_booking_pnr (pnr),
  KEY idx_booking_user (user_id),
  KEY idx_booking_status (status),
  CONSTRAINT fk_bookings_user FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
 
-- ------------------------------------------------------------
 
CREATE TABLE IF NOT EXISTS booking_passengers (
  id          INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  booking_id  INT UNSIGNED    NOT NULL,
  seat_id     INT UNSIGNED    NOT NULL,
  name        VARCHAR(100)    NOT NULL,
  age         TINYINT UNSIGNED NOT NULL,
  gender      ENUM('male','female','other') NOT NULL,
  id_type     VARCHAR(30)     NULL DEFAULT NULL,
  id_number   VARCHAR(50)     NULL DEFAULT NULL,
  PRIMARY KEY (id),
  KEY idx_bp_booking (booking_id),
  KEY idx_bp_seat (seat_id),
  CONSTRAINT fk_bp_booking FOREIGN KEY (booking_id) REFERENCES bookings(id),
  CONSTRAINT fk_bp_seat    FOREIGN KEY (seat_id)    REFERENCES seats(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
 
-- ============================================================
--  MODULE 6: PAYMENTS
-- ============================================================
 
CREATE TABLE IF NOT EXISTS payments (
  id               INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  booking_id       INT UNSIGNED    NOT NULL,
  payment_method   ENUM('UPI','CREDIT_CARD','DEBIT_CARD','NET_BANKING','WALLET','CASH') NOT NULL,
  status           ENUM('pending','success','failed','refunded') NOT NULL DEFAULT 'pending',
  amount           DECIMAL(10,2)   NOT NULL,
  transaction_ref  VARCHAR(100)    NULL DEFAULT NULL,
  gateway_ref      VARCHAR(100)    NULL DEFAULT NULL,
  paid_at          TIMESTAMP       NULL DEFAULT NULL,
  refunded_at      TIMESTAMP       NULL DEFAULT NULL,
  refund_amount    DECIMAL(10,2)   NULL DEFAULT NULL,
  refund_reason    VARCHAR(255)    NULL DEFAULT NULL,
  created_at       TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_payment_booking (booking_id),
  KEY idx_payment_status (status),
  CONSTRAINT fk_payments_booking FOREIGN KEY (booking_id) REFERENCES bookings(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
 
-- ============================================================
--  MODULE 7: WALLET
-- ============================================================
 
CREATE TABLE IF NOT EXISTS wallets (
  id          INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  user_id     INT UNSIGNED    NOT NULL,
  balance     DECIMAL(12,2)   NOT NULL DEFAULT 0.00,
  updated_at  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_wallet_user (user_id),
  CONSTRAINT fk_wallet_user FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
 
-- ------------------------------------------------------------
 
CREATE TABLE IF NOT EXISTS wallet_transactions (
  id             INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  wallet_id      INT UNSIGNED    NOT NULL,
  user_id        INT UNSIGNED    NOT NULL,
  type           ENUM('credit','debit') NOT NULL,
  amount         DECIMAL(10,2)   NOT NULL,
  balance_after  DECIMAL(12,2)   NOT NULL,
  source         ENUM('booking','refund','topup','cashback','admin_credit') NOT NULL,
  reference_id   INT UNSIGNED    NULL DEFAULT NULL,
  description    VARCHAR(255)    NULL DEFAULT NULL,
  created_at     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_wt_wallet (wallet_id),
  KEY idx_wt_user   (user_id),
  CONSTRAINT fk_wt_wallet FOREIGN KEY (wallet_id) REFERENCES wallets(id),
  CONSTRAINT fk_wt_user   FOREIGN KEY (user_id)   REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
 
-- ============================================================
--  MODULE 8: OFFERS & COUPONS
-- ============================================================
 
CREATE TABLE IF NOT EXISTS coupons (
  id                   INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  code                 VARCHAR(30)     NOT NULL,
  description          VARCHAR(255)    NULL DEFAULT NULL,
  discount_type        ENUM('flat','percentage') NOT NULL,
  discount_value       DECIMAL(8,2)    NOT NULL,
  min_booking_amount   DECIMAL(10,2)   NOT NULL DEFAULT 0.00,
  max_discount         DECIMAL(10,2)   NULL DEFAULT NULL,
  usage_limit          INT UNSIGNED    NULL DEFAULT NULL,
  per_user_limit       TINYINT UNSIGNED NOT NULL DEFAULT 1,
  used_count           INT UNSIGNED    NOT NULL DEFAULT 0,
  applicable_routes    JSON            NOT NULL DEFAULT ('[]'),
  applicable_bus_types JSON            NOT NULL DEFAULT ('[]'),
  valid_from           DATETIME        NOT NULL,
  valid_until          DATETIME        NOT NULL,
  status               ENUM('active','inactive','expired') NOT NULL DEFAULT 'active',
  created_by           INT UNSIGNED    NULL DEFAULT NULL,
  created_at           TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at           TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_coupon_code (code),
  KEY idx_coupon_status (status),
  KEY idx_coupon_validity (valid_from, valid_until),
  CONSTRAINT fk_coupons_admin FOREIGN KEY (created_by) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
 
-- ------------------------------------------------------------
 
CREATE TABLE IF NOT EXISTS coupon_usages (
  id                INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  coupon_id         INT UNSIGNED    NOT NULL,
  booking_id        INT UNSIGNED    NOT NULL,
  user_id           INT UNSIGNED    NOT NULL,
  discount_applied  DECIMAL(10,2)   NOT NULL,
  used_at           TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_user_coupon_booking (user_id, coupon_id, booking_id),
  KEY idx_cu_coupon  (coupon_id),
  KEY idx_cu_booking (booking_id),
  CONSTRAINT fk_cu_coupon  FOREIGN KEY (coupon_id)  REFERENCES coupons(id),
  CONSTRAINT fk_cu_booking FOREIGN KEY (booking_id) REFERENCES bookings(id),
  CONSTRAINT fk_cu_user    FOREIGN KEY (user_id)    REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
 
-- ============================================================
--  MODULE 9: REVIEWS & RATINGS
-- ============================================================
 
CREATE TABLE IF NOT EXISTS reviews (
  id           INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  user_id      INT UNSIGNED    NOT NULL,
  booking_id   INT UNSIGNED    NOT NULL,
  schedule_id  INT UNSIGNED    NOT NULL,
  rating       TINYINT UNSIGNED NOT NULL,
  comment      TEXT            NULL DEFAULT NULL,
  status       ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  admin_note   VARCHAR(255)    NULL DEFAULT NULL,
  created_at   TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_review_booking (booking_id),
  KEY idx_review_user     (user_id),
  KEY idx_review_schedule (schedule_id),
  KEY idx_review_status   (status),
  CONSTRAINT fk_reviews_user     FOREIGN KEY (user_id)     REFERENCES users(id),
  CONSTRAINT fk_reviews_booking  FOREIGN KEY (booking_id)  REFERENCES bookings(id),
  CONSTRAINT fk_reviews_schedule FOREIGN KEY (schedule_id) REFERENCES schedules(id),
  CONSTRAINT chk_rating CHECK (rating BETWEEN 1 AND 5)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
 
-- ============================================================
--  UTILITY: PNR GENERATOR (Stored Procedure)
-- ============================================================
 
DELIMITER $$
 
CREATE PROCEDURE IF NOT EXISTS generate_pnr(OUT pnr_out VARCHAR(12))
BEGIN
  DECLARE new_pnr VARCHAR(12);
  DECLARE pnr_exists INT DEFAULT 1;
 
  WHILE pnr_exists > 0 DO
    SET new_pnr = CONCAT(
      'RB',
      UPPER(SUBSTRING(MD5(RAND()), 1, 10))
    );
    SELECT COUNT(*) INTO pnr_exists FROM bookings WHERE pnr = new_pnr;
  END WHILE;
 
  SET pnr_out = new_pnr;
END$$
 
DELIMITER ;
 
-- ============================================================
--  UTILITY: UPDATE OPERATOR RATING (Trigger)
-- ============================================================
 
DELIMITER $$
 
CREATE TRIGGER IF NOT EXISTS trg_update_operator_rating
AFTER INSERT ON reviews
FOR EACH ROW
BEGIN
  IF NEW.status = 'approved' THEN
    UPDATE operators op
    JOIN buses b       ON b.operator_id = op.id
    JOIN schedules s   ON s.bus_id = b.id
    SET op.rating = (
      SELECT ROUND(AVG(r.rating), 2)
      FROM reviews r
      WHERE r.schedule_id = s.id
        AND r.status = 'approved'
    ),
    op.total_reviews = (
      SELECT COUNT(*)
      FROM reviews r
      WHERE r.schedule_id = s.id
        AND r.status = 'approved'
    )
    WHERE s.id = NEW.schedule_id;
  END IF;
END$$
 
DELIMITER ;
 
-- ============================================================
--  UTILITY: DECREMENT AVAILABLE SEATS (Trigger)
-- ============================================================
 
DELIMITER $$
 
CREATE TRIGGER IF NOT EXISTS trg_seat_booked
AFTER UPDATE ON seats
FOR EACH ROW
BEGIN
  IF OLD.status = 'available' AND NEW.status = 'booked' THEN
    UPDATE schedules
    SET available_seats = available_seats - 1
    WHERE id = NEW.schedule_id;
  END IF;
 
  IF OLD.status = 'booked' AND NEW.status = 'available' THEN
    UPDATE schedules
    SET available_seats = available_seats + 1
    WHERE id = NEW.schedule_id;
  END IF;
END$$
 
DELIMITER ;
 
-- ============================================================
--  UTILITY: INCREMENT COUPON USED COUNT (Trigger)
-- ============================================================
 
DELIMITER $$
 
CREATE TRIGGER IF NOT EXISTS trg_coupon_used
AFTER INSERT ON coupon_usages
FOR EACH ROW
BEGIN
  UPDATE coupons
  SET used_count = used_count + 1
  WHERE id = NEW.coupon_id;
END$$
 
DELIMITER ;
 
SET FOREIGN_KEY_CHECKS = 1;
 
-- ============================================================
--  SCHEMA SUMMARY
-- ============================================================
--
--  Tables (15):
--    roles, users
--    operators, buses, routes, schedules, seats
--    bookings, booking_passengers
--    payments
--    wallets, wallet_transactions
--    coupons, coupon_usages
--    reviews
--
--  Stored Procedures (1):
--    generate_pnr()
--
--  Triggers (3):
--    trg_update_operator_rating  — auto-updates operator avg rating
--    trg_seat_booked             — auto-decrements available_seats
--    trg_coupon_used             — auto-increments coupon used_count
--
-- ============================================================