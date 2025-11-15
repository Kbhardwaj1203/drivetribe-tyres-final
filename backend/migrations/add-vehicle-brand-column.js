const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '..', '.env') });

async function addVehicleBrandColumn() {
  let connection;
  
  try {
    // Create database connection
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'drivetribe_tyres',
      multipleStatements: true
    });

    console.log('✅ Connected to database');
    console.log(`📊 Database: ${process.env.DB_NAME || 'drivetribe_tyres'}`);
    console.log('');

    // Check if column exists
    const [columns] = await connection.execute(
      `SELECT COLUMN_NAME 
       FROM INFORMATION_SCHEMA.COLUMNS 
       WHERE TABLE_SCHEMA = ? 
       AND TABLE_NAME = 'products' 
       AND COLUMN_NAME = 'vehicle_brand'`,
      [process.env.DB_NAME || 'drivetribe_tyres']
    );

    if (columns.length > 0) {
      console.log('ℹ️  Column "vehicle_brand" already exists in products table');
    } else {
      console.log('➕ Adding column "vehicle_brand" to products table...');
      
      await connection.execute(
        `ALTER TABLE products 
         ADD COLUMN vehicle_brand VARCHAR(100) NULL 
         COMMENT 'Vehicle brand associated with the product (e.g., Honda, Yamaha, etc.)'`
      );
      
      console.log('✅ Column "vehicle_brand" added successfully');
    }

    // Check if index exists
    const [indexes] = await connection.execute(
      `SELECT INDEX_NAME 
       FROM INFORMATION_SCHEMA.STATISTICS 
       WHERE TABLE_SCHEMA = ? 
       AND TABLE_NAME = 'products' 
       AND INDEX_NAME = 'idx_vehicle_brand'`,
      [process.env.DB_NAME || 'drivetribe_tyres']
    );

    if (indexes.length > 0) {
      console.log('ℹ️  Index "idx_vehicle_brand" already exists');
    } else {
      console.log('➕ Creating index "idx_vehicle_brand" on vehicle_brand column...');
      
      await connection.execute(
        `CREATE INDEX idx_vehicle_brand ON products(vehicle_brand)`
      );
      
      console.log('✅ Index "idx_vehicle_brand" created successfully');
    }

    console.log('');
    console.log('🎉 Migration completed successfully!');
    console.log('');
    console.log('📝 Next steps:');
    console.log('   1. Restart your backend server');
    console.log('   2. The vehicle_brand field will now appear in API responses');
    console.log('   3. Existing products will have vehicle_brand: null');
    console.log('   4. You can now add/edit vehicle_brand for products via admin panel');

  } catch (error) {
    console.error('');
    console.error('❌ Migration failed:');
    console.error(error.message);
    
    if (error.code === 'ER_DUP_FIELDNAME') {
      console.error('');
      console.error('ℹ️  The column already exists. This is safe to ignore.');
    } else if (error.code === 'ER_DUP_KEYNAME') {
      console.error('');
      console.error('ℹ️  The index already exists. This is safe to ignore.');
    } else {
      console.error('');
      console.error('Please check:');
      console.error('   - Database connection settings in .env file');
      console.error('   - Database exists and is accessible');
      console.error('   - User has ALTER TABLE permissions');
      process.exit(1);
    }
  } finally {
    if (connection) {
      await connection.end();
      console.log('');
      console.log('🔌 Database connection closed');
    }
  }
}

// Run the migration
addVehicleBrandColumn()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error('Unexpected error:', error);
    process.exit(1);
  });

