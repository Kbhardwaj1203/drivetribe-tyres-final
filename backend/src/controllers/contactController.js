const asyncHandler = require('../utils/asyncHandler');
const contactModel = require('../models/contactModel');
const ExcelJS = require('exceljs');

const submitContact = asyncHandler(async (req, res) => {
  const { name, email, phone, message } = req.body;

  if (!name || !email || !phone || !message) {
    return res.status(422).json({ message: 'All fields are required' });
  }

  const entry = await contactModel.create({ name, email, phone, message });
  res.status(201).json({ message: 'Message received', entry });
});

const listContacts = asyncHandler(async (req, res) => {
  let page = Number(req.query.page);
  let limit = Number(req.query.limit);

  if (!isFinite(page) || isNaN(page) || page < 1) {
    page = 1;
  }
  if (!isFinite(limit) || isNaN(limit) || limit < 1) {
    limit = 20;
  }

  // Ensure limit and offset are integers
  limit = Math.floor(limit);
  const offset = Math.floor((page - 1) * limit);

  const result = await contactModel.getAll({ limit, offset });
  res.json({
    items: result.rows,
    total: result.total,
    page: page,
    limit: limit
  });
});

const deleteContact = asyncHandler(async (req, res) => {
  await contactModel.remove(req.params.id);
  res.json({ message: 'Contact entry deleted successfully' });
});

const exportContacts = asyncHandler(async (req, res) => {
  const result = await contactModel.getAll({ limit: 10000, offset: 0 });

  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Contact Messages');

  worksheet.columns = [
    { header: 'ID', key: 'id', width: 10 },
    { header: 'Name', key: 'name', width: 25 },
    { header: 'Email', key: 'email', width: 30 },
    { header: 'Phone', key: 'phone', width: 18 },
    { header: 'Message', key: 'message', width: 60 },
    { header: 'Received At', key: 'created_at', width: 25 }
  ];

  result.rows.forEach((row) => {
    worksheet.addRow(row);
  });

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename=contact-messages.xlsx');

  await workbook.xlsx.write(res);
  res.end();
});

module.exports = {
  submitContact,
  listContacts,
  deleteContact,
  exportContacts,
};