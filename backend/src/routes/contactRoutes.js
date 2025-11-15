const express = require('express');
const router = express.Router();
const contactController = require('../controllers/contactController');
const { requireAuth } = require('../middleware/authMiddleware');

router.post('/', contactController.submitContact);
router.get('/', requireAuth, contactController.listContacts);
router.get('/export/excel', requireAuth, contactController.exportContacts);
router.delete('/:id', requireAuth, contactController.deleteContact);

module.exports = router;