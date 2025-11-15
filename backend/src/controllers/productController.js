const { validationResult } = require('express-validator');
const asyncHandler = require('../utils/asyncHandler');
const productModel = require('../models/productModel');
const path = require('path');
const fs = require('fs');

const listProducts = asyncHandler(async (req, res) => {
  const { search, brand, category, featured } = req.query;
  let page = Number(req.query.page);
  let limit = Number(req.query.limit);

  if (!isFinite(page) || isNaN(page) || page < 1) {
    page = 1;
  }
  if (!isFinite(limit) || isNaN(limit) || limit < 1) {
    limit = 12;
  }

  // Ensure limit and offset are integers
  limit = Math.floor(limit);
  const offset = Math.floor((page - 1) * limit);

  // Defensive check: ensure limit and offset are non-negative integers
  if (limit < 0) limit = 12;
  if (offset < 0) offset = 0;

  console.log('listProducts - limit:', limit, 'offset:', offset);

  const featuredParam = featured !== undefined ? featured === 'true' || featured === true || featured === '1' : undefined;

  const result = await productModel.getAll({ search, brand, category, featured: featuredParam, limit, offset });

  res.json({
    items: result.rows,
    total: result.total,
    page: page,
    limit: limit
  });
});

const getProduct = asyncHandler(async (req, res) => {
  const product = await productModel.getById(req.params.id);
  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }
  res.json(product);
});

const createProduct = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    // Delete uploaded file if validation fails
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    return res.status(422).json({ errors: errors.array() });
  }

  const productData = { ...req.body };
  if (req.file) {
    productData.image_url = `/uploads/${req.file.filename}`;
  }

  const product = await productModel.create(productData);
  res.status(201).json({ message: 'Product created successfully', product });
});

const updateProduct = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    // Delete uploaded file if validation fails
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    return res.status(422).json({ errors: errors.array() });
  }

  const existing = await productModel.getById(req.params.id);
  if (!existing) {
    // Delete uploaded file if product not found
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    return res.status(404).json({ message: 'Product not found' });
  }

  const productData = { ...req.body };
  if (req.file) {
    productData.image_url = `/uploads/${req.file.filename}`;
  }

  const updated = await productModel.update(req.params.id, productData);
  res.json({ message: 'Product updated successfully', product: updated });
});

const deleteProduct = asyncHandler(async (req, res) => {
  const existing = await productModel.getById(req.params.id);
  if (!existing) {
    return res.status(404).json({ message: 'Product not found' });
  }

  // Delete image file if exists
  if (existing.image_url) {
    const imagePath = path.join(__dirname, '../../', existing.image_url);
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
    }
  }

  await productModel.remove(req.params.id);
  res.json({ message: 'Product deleted successfully' });
});

module.exports = {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
};