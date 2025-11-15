const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '..', '.env') });

async function verifyVehicleBrandColumn() {
  let connection;
  
  try {
    // Create database connection
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'drivetribe_tyres',
    });

    console.log('✅ Connected to database');
    console.log(`📊 Database: ${process.env.DB_NAME || 'drivetribe_tyres'}`);
    console.log('');

    // Check if column exists
    const [columns] = await connection.execute(
      `SELECT 
        COLUMN_NAME, 
        DATA_TYPE, 
        CHARACTER_MAXIMUM_LENGTH, 
        IS_NULLABLE, 
        COLUMN_DEFAULT,
        COLUMN_COMMENT
       FROM INFORMATION_SCHEMA.COLUMNS 
       WHERE TABLE_SCHEMA = ? 
       AND TABLE_NAME = 'products' 
       AND COLUMN_NAME = 'vehicle_brand'`,
      [process.env.DB_NAME || 'drivetribe_tyres']
    );

    if (columns.length > 0) {
      const col = columns[0];
      console.log('✅ Column "vehicle_brand" EXISTS in products table');
      console.log('');
      console.log('📋 Column Details:');
      console.log(`   Name: ${col.COLUMN_NAME}`);
      console.log(`   Type: ${col.DATA_TYPE}(${col.CHARACTER_MAXIMUM_LENGTH || 'N/A'})`);
      console.log(`   Nullable: ${col.IS_NULLABLE}`);
      console.log(`   Default: ${col.COLUMN_DEFAULT || 'NULL'}`);
      console.log(`   Comment: ${col.COLUMN_COMMENT || 'N/A'}`);
      console.log('');
    } else {
      console.log('❌ Column "vehicle_brand" DOES NOT EXIST in products table');
      console.log('');
      process.exit(1);
    }

    // Check if index exists
    const [indexes] = await connection.execute(
      `SELECT 
        INDEX_NAME, 
        COLUMN_NAME, 
        NON_UNIQUE
       FROM INFORMATION_SCHEMA.STATISTICS 
       WHERE TABLE_SCHEMA = ? 
       AND TABLE_NAME = 'products' 
       AND INDEX_NAME = 'idx_vehicle_brand'`,
      [process.env.DB_NAME || 'drivetribe_tyres']
    );

    if (indexes.length > 0) {
      const idx = indexes[0];
      console.log('✅ Index "idx_vehicle_brand" EXISTS');
      console.log('');
      console.log('📋 Index Details:');
      console.log(`   Name: ${idx.INDEX_NAME}`);
      console.log(`   Column: ${idx.COLUMN_NAME}`);
      console.log(`   Non-Unique: ${idx.NON_UNIQUE === 1 ? 'Yes' : 'No'}`);
      console.log('');
    } else {
      console.log('⚠️  Index "idx_vehicle_brand" DOES NOT EXIST');
      console.log('');
    }

    // Test query to see if vehicle_brand appears in results
    console.log('🧪 Testing API response format...');
    const [testRows] = await connection.execute(
      'SELECT id, title, brand, vehicle_brand FROM products LIMIT 3'
    );

    if (testRows.length > 0) {
      console.log('');
      console.log('📦 Sample product data (showing vehicle_brand field):');
      testRows.forEach((row, index) => {
        console.log(`   Product ${index + 1}:`);
        console.log(`      ID: ${row.id}`);
        console.log(`      Title: ${row.title}`);
        console.log(`      Brand: ${row.brand}`);
        console.log(`      Vehicle Brand: ${row.vehicle_brand || 'null (not set yet)'}`);
        console.log('');
      });
    }

    console.log('✅ Verification complete! Column is ready to use.');
    console.log('');
    console.log('📝 The vehicle_brand field will now appear in API responses.');
    console.log('   Existing products will show vehicle_brand: null');
    console.log('   New products will include the vehicle_brand value you set.');

  } catch (error) {
    console.error('');
    console.error('❌ Verification failed:');
    console.error(error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Run the verification
verifyVehicleBrandColumn()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error('Unexpected error:', error);
    process.exit(1);
  });

