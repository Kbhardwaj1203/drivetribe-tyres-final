const express = require('express');
const { body } = require('express-validator');
const multer = require('multer');
const path = require('path');
const router = express.Router();
const productController = require('../controllers/productController');
const { requireAuth } = require('../middleware/authMiddleware');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

const brandOptions = ['METZELER', 'MICHELIN', 'PIRELLI'];
const categoryOptions = [
  'Supersports Tyres',
  'Sport Touring Tyres',
  'Dual Sport Tyres',
  'Cruiser Tyres',
  'Racing Slick',
  'Knobby Tyres'
];

const createValidation = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('width').trim().notEmpty().withMessage('Width is required'),
  body('size').trim().notEmpty().withMessage('Size is required'),
  body('aspect_ratio').trim().notEmpty().withMessage('Aspect ratio is required'),
  body('rim_size').trim().notEmpty().withMessage('Rim size is required'),
  body('load_index').trim().notEmpty().withMessage('Load index is required'),
  body('speed_index').trim().notEmpty().withMessage('Speed index is required'),
  body('warranty').trim().notEmpty().withMessage('Warranty is required'),
  body('brand').isIn(brandOptions).withMessage('Invalid brand'),
  body('category').isIn(categoryOptions).withMessage('Invalid category'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('image_url').optional({ nullable: true }).isURL().withMessage('Image URL must be valid')
];

const updateValidation = [
  body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
  body('description').optional().trim().notEmpty().withMessage('Description cannot be empty'),
  body('width').optional().trim().notEmpty().withMessage('Width cannot be empty'),
  body('size').optional().trim().notEmpty().withMessage('Size cannot be empty'),
  body('aspect_ratio').optional().trim().notEmpty().withMessage('Aspect ratio cannot be empty'),
  body('rim_size').optional().trim().notEmpty().withMessage('Rim size cannot be empty'),
  body('load_index').optional().trim().notEmpty().withMessage('Load index cannot be empty'),
  body('speed_index').optional().trim().notEmpty().withMessage('Speed index cannot be empty'),
  body('warranty').optional().trim().notEmpty().withMessage('Warranty cannot be empty'),
  body('brand').optional().isIn(brandOptions).withMessage('Invalid brand'),
  body('category').optional().isIn(categoryOptions).withMessage('Invalid category'),
  body('price').optional().isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('image_url').optional({ nullable: true }).isURL().withMessage('Image URL must be valid')
];

router.get('/', productController.listProducts);
router.get('/:id', productController.getProduct);
router.post('/', requireAuth, upload.single('image'), createValidation, productController.createProduct);
router.put('/:id', requireAuth, upload.single('image'), updateValidation, productController.updateProduct);
router.delete('/:id', requireAuth, productController.deleteProduct);

module.exports = router;