const Book = require('../models/Book');
const Rental = require('../models/Rental');

// Get all books
exports.getAllBooks = async (req, res) => {
  try {
    const books = await Book.find().sort({ createdAt: -1 });
    res.json(books);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single book
exports.getBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id).populate('comments.userId', 'name');
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    res.json(book);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Add new book (Admin)
exports.addBook = async (req, res) => {
  try {
    const newBook = new Book(req.body);
    await newBook.save();
    res.json({ success: true, book: newBook });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update book
exports.updateBook = async (req, res) => {
  try {
    const book = await Book.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, book });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete book
exports.deleteBook = async (req, res) => {
  try {
    await Book.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Book deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Like book
exports.likeBook = async (req, res) => {
  try {
    // 1. Get User ID safely
    let userId;
    
    if (req.user && req.user._id) {
      userId = req.user._id;
    } else if (req.body && req.body.userId) {
      userId = req.body.userId;
    }

    // 2. DEBUG LOG (This will print in your VS Code terminal)
    console.log("Like Request Received. UserID:", userId);

    if (!userId) {
      return res.status(400).json({ message: "User ID is missing from request body" });
    }

    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });

    // 3. Ensure array exists
    if (!book.likedBy) book.likedBy = [];

    // 4. Check if user ID is in the array
    // We convert both to strings to be safe
    const index = book.likedBy.findIndex(id => id.toString() === userId.toString());

    if (index === -1) {
      book.likedBy.push(userId); // Add like
    } else {
      book.likedBy.splice(index, 1); // Remove like
    }

    await book.save();

    res.json({
      success: true,
      likedBy: book.likedBy
    });
  } catch (error) {
    console.error("Like Error:", error);
    res.status(500).json({ message: error.message });
  }
};


// Add comment
exports.addComment = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    book.comments.push(req.body);
    await book.save();
    res.json({ success: true, comments: book.comments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Create rental request
exports.createRentalRequest = async (req, res) => {
  try {
    const { bookId, userId, bookTitle, userName, userEmail } = req.body;
    
    const rental = new Rental({
      bookId,
      userId,
      bookTitle,
      userName,
      userEmail
    });
    
    await rental.save();
    res.json({ success: true, rental });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all rental requests
exports.getRentalRequests = async (req, res) => {
  try {
    const rentals = await Rental.find().populate('bookId').populate('userId').sort({ requestDate: -1 });
    res.json(rentals);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update rental status
exports.updateRentalStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const rental = await Rental.findById(req.params.id);
    
    rental.status = status;
    
    if (status === 'approved') {
      rental.approvalDate = new Date();
      rental.dueDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000); // 14 days from now
      
      // Update book availability
      await Book.findByIdAndUpdate(rental.bookId, { available: false, rentedBy: rental.userId });
    } else if (status === 'returned') {
      rental.returnDate = new Date();
      
      // Update book availability
      await Book.findByIdAndUpdate(rental.bookId, { available: true, rentedBy: null });
    }
    
    await rental.save();
    res.json({ success: true, rental });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
