-- Migration: Add is_featured column to products table
-- Run this SQL to add the featured products feature

ALTER TABLE products 
ADD COLUMN is_featured BOOLEAN DEFAULT FALSE AFTER category;

-- Optional: Add index for better query performance
CREATE INDEX idx_is_featured ON products(is_featured);




