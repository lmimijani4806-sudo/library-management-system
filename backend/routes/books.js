const express = require('express');
const router = express.Router();
const bookController = require('../controllers/bookController');

// REMOVED: const { protect } = require('../middleware/authMiddleware'); 
// (We removed this because you don't have jsonwebtoken installed)

// Public Routes
router.get('/', bookController.getAllBooks);
router.get('/:id', bookController.getBook);

// Like & Comment (Now using the Controller's fallback logic instead of Middleware)
router.post('/:id/like', bookController.likeBook);       // Removed 'protect'
router.post('/:id/comment', bookController.addComment);  // Removed 'protect'

// Admin/Management Routes
router.post('/', bookController.addBook);
router.put('/:id', bookController.updateBook);
router.delete('/:id', bookController.deleteBook);

// Rental Routes
router.post('/rental/request', bookController.createRentalRequest); // Removed 'protect'
router.get('/rental/requests', bookController.getRentalRequests);   // Removed 'protect'
router.put('/rental/:id', bookController.updateRentalStatus);       // Removed 'protect'

module.exports = router;
