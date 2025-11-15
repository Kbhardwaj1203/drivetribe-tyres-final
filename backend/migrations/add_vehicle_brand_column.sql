-- Add vehicle_brand column to products table if it doesn't exist
-- This migration adds the vehicle_brand column to allow products to be associated with vehicle brands

-- For MySQL 8.0.19+ (supports IF NOT EXISTS):
-- ALTER TABLE products 
-- ADD COLUMN IF NOT EXISTS vehicle_brand VARCHAR(100) NULL 
-- COMMENT 'Vehicle brand associated with the product (e.g., Honda, Yamaha, etc.)';

-- For MySQL versions that don't support IF NOT EXISTS, use this (will error if column exists, but that's safe to ignore):
ALTER TABLE products 
ADD COLUMN vehicle_brand VARCHAR(100) NULL 
COMMENT 'Vehicle brand associated with the product (e.g., Honda, Yamaha, etc.)';

-- Create index for faster queries on vehicle_brand
-- For MySQL 8.0.19+ (supports IF NOT EXISTS):
-- CREATE INDEX IF NOT EXISTS idx_vehicle_brand ON products(vehicle_brand);

-- For MySQL versions that don't support IF NOT EXISTS, use this (will error if index exists, but that's safe to ignore):
CREATE INDEX idx_vehicle_brand ON products(vehicle_brand);

