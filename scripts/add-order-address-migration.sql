-- Migration: Add delivery address and delivery method columns to orders table
-- Documentation only - do not execute if already applied.

ALTER TABLE orders
  ADD COLUMN contact_phone VARCHAR(20) NULL,
  ADD COLUMN shipping_name VARCHAR(120) NULL,
  ADD COLUMN shipping_phone VARCHAR(20) NULL,
  ADD COLUMN shipping_address VARCHAR(255) NULL,
  ADD COLUMN shipping_city VARCHAR(100) NULL,
  ADD COLUMN shipping_postal_code VARCHAR(20) NULL,
  ADD COLUMN delivery_method VARCHAR(20) NULL;
