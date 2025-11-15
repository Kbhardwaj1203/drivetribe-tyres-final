# Migration: Add vehicle_brand Column

## Quick Migration

To add the `vehicle_brand` column to your production database, you have two options:

### Option 1: Run the Node.js Script (Recommended)

```bash
cd backend
node migrations/add-vehicle-brand-column.js
```

### Option 2: Run SQL Directly

Connect to your production database and run:

```sql
ALTER TABLE products 
ADD COLUMN vehicle_brand VARCHAR(100) NULL 
COMMENT 'Vehicle brand associated with the product (e.g., Honda, Yamaha, etc.)';

CREATE INDEX idx_vehicle_brand ON products(vehicle_brand);
```

## Verification

After running the migration, verify it worked:

```bash
cd backend
node migrations/verify-vehicle-brand-column.js
```

## Troubleshooting

If you get "column already exists" error, it means the migration was already run successfully. This is safe to ignore.

