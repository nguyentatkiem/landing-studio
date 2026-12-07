-- Wave 2 (Phase 24, 25, 26): Courses LMS & Membership Portal, Appointment Calendar Suite & E-Commerce Catalog/Coupons/Orders

-- Phase 24: Courses & Membership Enrollments
CREATE TABLE IF NOT EXISTS courses (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  subtitle TEXT,
  cover_image TEXT,
  instructor_name TEXT NOT NULL DEFAULT 'Giảng viên',
  price_vnd INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'published',
  modules_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_courses_user ON courses(user_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_courses_slug ON courses(slug);

CREATE TABLE IF NOT EXISTS course_enrollments (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  student_name TEXT NOT NULL,
  student_email TEXT NOT NULL,
  student_phone TEXT,
  completed_lessons_json TEXT NOT NULL DEFAULT '[]',
  progress_pct INTEGER NOT NULL DEFAULT 0,
  certificate_issued_at TEXT,
  enrolled_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_enrollments_course ON course_enrollments(course_id, student_email);

-- Phase 25: Appointment Calendar Suite & Staff Round-Robin Settings
CREATE TABLE IF NOT EXISTS appointments (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  page_slug TEXT,
  service_name TEXT NOT NULL,
  booking_date TEXT NOT NULL,
  booking_time TEXT NOT NULL,
  duration_min INTEGER NOT NULL DEFAULT 45,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT,
  assigned_staff TEXT NOT NULL DEFAULT 'Chuyên viên trực lịch',
  status TEXT NOT NULL DEFAULT 'pending',
  notes TEXT,
  reminder_sent INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_appointments_user_date ON appointments(user_id, booking_date, booking_time);

CREATE TABLE IF NOT EXISTS calendar_settings (
  user_id TEXT PRIMARY KEY,
  settings_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Phase 26: Product Catalog, Coupons & Commerce Orders
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  sku TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  price_vnd INTEGER NOT NULL DEFAULT 0,
  compare_at_price_vnd INTEGER,
  image_url TEXT,
  category TEXT NOT NULL DEFAULT 'Sản phẩm chính',
  stock_qty INTEGER NOT NULL DEFAULT 99,
  variants_json TEXT NOT NULL DEFAULT '[]',
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_products_user ON products(user_id, updated_at DESC);

CREATE TABLE IF NOT EXISTS coupons (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  code TEXT NOT NULL,
  discount_type TEXT NOT NULL DEFAULT 'percent',
  discount_value INTEGER NOT NULL DEFAULT 10,
  min_order_vnd INTEGER NOT NULL DEFAULT 0,
  max_uses INTEGER NOT NULL DEFAULT 100,
  used_count INTEGER NOT NULL DEFAULT 0,
  expires_at TEXT,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_coupons_user_code ON coupons(user_id, code);

CREATE TABLE IF NOT EXISTS commerce_orders (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  order_code TEXT NOT NULL,
  page_slug TEXT,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT,
  shipping_address TEXT,
  items_summary TEXT NOT NULL,
  subtotal_vnd INTEGER NOT NULL DEFAULT 0,
  discount_vnd INTEGER NOT NULL DEFAULT 0,
  coupon_code TEXT,
  total_vnd INTEGER NOT NULL DEFAULT 0,
  payment_method TEXT NOT NULL DEFAULT 'cod',
  payment_status TEXT NOT NULL DEFAULT 'unpaid',
  fulfillment_status TEXT NOT NULL DEFAULT 'pending',
  abandoned_recovered INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_commerce_orders_user ON commerce_orders(user_id, created_at DESC);
