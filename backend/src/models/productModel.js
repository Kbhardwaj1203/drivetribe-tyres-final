const db = require('../config/db');

async function getAll({ search, brand, category, featured, limit = 50, offset = 0 }) {
  const conditions = [];
  const params = [];

  if (search && search.trim().length > 0) {
    // Case-insensitive search using LOWER() for columns and search term
    const searchTerm = `%${search.trim().toLowerCase()}%`;
    conditions.push('(LOWER(title) LIKE ? OR LOWER(description) LIKE ? OR LOWER(brand) LIKE ? OR LOWER(category) LIKE ?)');
    params.push(searchTerm, searchTerm, searchTerm, searchTerm);
    console.log('Search query:', search, 'Search term:', searchTerm);
  }

  if (brand) {
    conditions.push('brand = ?');
    params.push(brand);
  }

  if (category) {
    conditions.push('category = ?');
    params.push(category);
  }

  if (featured !== undefined && featured !== null) {
    conditions.push('is_featured = ?');
    params.push(featured === true || featured === 'true' || featured === '1' ? 1 : 0);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  console.log('getAll products - limit:', limit, 'offset:', offset, 'params:', params);
  // Use parameterized LIMIT/OFFSET via template literals with validated integers
  const [rows] = await db.query(
    `SELECT * FROM products ${whereClause} ORDER BY is_featured DESC, created_at DESC LIMIT ${Number(limit)|0} OFFSET ${Number(offset)|0}`,
    params
  );

  const [countRows] = await db.query(
    `SELECT COUNT(*) AS total FROM products ${whereClause}`,
    params
  );
  const total = countRows[0].total;

  return { rows, total };
}



async function getById(id) {
  const [rows] = await db.execute('SELECT * FROM products WHERE id = ?', [id]);
  return rows[0] || null;
}

async function create(product) {
  const {
    title,
    description,
    width,
    size,
    aspect_ratio,
    rim_size,
    load_index,
    speed_index,
    warranty,
    brand,
    category,
    vehicle_brand,
    price,
    image_url,
    is_featured
  } = product;

  const [result] = await db.execute(
    `INSERT INTO products (
      title, description, width, size, aspect_ratio, rim_size,
      load_index, speed_index, warranty, brand, category, vehicle_brand, price, image_url, is_featured
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)` ,
    [
      title,
      description,
      width,
      size,
      aspect_ratio,
      rim_size,
      load_index,
      speed_index,
      warranty,
      brand,
      category,
      vehicle_brand || null,
      price,
      image_url,
      is_featured === true || is_featured === 1 || is_featured === '1' || is_featured === 'true' ? 1 : 0
    ]
  );

  return { id: result.insertId, ...product };
}

async function update(id, product) {
  const fields = [
    'title',
    'description',
    'width',
    'size',
    'aspect_ratio',
    'rim_size',
    'load_index',
    'speed_index',
    'warranty',
    'brand',
    'category',
    'vehicle_brand',
    'price',
    'image_url',
    'is_featured'
  ];

  const updates = [];
  const params = [];

  fields.forEach((field) => {
    if (Object.prototype.hasOwnProperty.call(product, field)) {
      if (field === 'is_featured') {
        updates.push(`${field} = ?`);
        // Properly handle boolean conversion - check for false values (0, '0', false, 'false')
        const featuredValue = product[field];
        const isFeatured = featuredValue === true || featuredValue === 1 || featuredValue === '1' || featuredValue === 'true';
        params.push(isFeatured ? 1 : 0);
      } else if (field === 'vehicle_brand') {
        // Handle vehicle_brand - allow null or empty string to be set to null
        updates.push(`${field} = ?`);
        const vehicleBrandValue = product[field];
        params.push(vehicleBrandValue && vehicleBrandValue.trim() !== '' ? vehicleBrandValue : null);
      } else {
        updates.push(`${field} = ?`);
        params.push(product[field]);
      }
    }
  });

  if (!updates.length) {
    return getById(id);
  }

  params.push(id);

  await db.execute(
    `UPDATE products SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
    params
  );

  return getById(id);
}

async function remove(id) {
  await db.execute('DELETE FROM products WHERE id = ?', [id]);
}

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove,
};