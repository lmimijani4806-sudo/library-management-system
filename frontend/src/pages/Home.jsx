import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import BookCard from '../components/BookCard';
import { FiSearch } from 'react-icons/fi';
import API from '../utils/api';

const Home = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    try {
      setLoading(true);
      const response = await API.get('/books');
      setBooks(response.data);
    } catch (error) {
      console.error('Error fetching books:', error);
    } finally {
      setLoading(false);
    }
  };

  // Update like count without refreshing - THIS IS IMPORTANT
    // Update like data without refreshing
  const handleLikeUpdate = (bookId, newLikedBy) => {
    setBooks(prevBooks => 
      prevBooks.map(book => 
        book._id === bookId ? { ...book, likedBy: newLikedBy } : book
      )
    );
  };


  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) {
      fetchBooks();
      return;
    }

    try {
      setLoading(true);
      const response = await API.get('/books');
      const filtered = response.data.filter(book =>
        book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.genre.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setBooks(filtered);
    } catch (error) {
      console.error('Error searching books:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      {/* Hero Section */}
      <div 
        className="relative bg-cover bg-center h-96"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=1920')`,
        }}
      >
        <div className="absolute inset-0 bg-black bg-opacity-50"></div>
        <div className="relative z-10 flex flex-col items-center justify-center h-full px-4">
          <h1 className="text-5xl font-bold text-white mb-4 text-center">
            Discover Your Next Great Read
          </h1>
          <p className="text-xl text-gray-200 mb-8 text-center">
            Explore thousands of books from our collection
          </p>
          
          {/* Search Bar */}
          <form onSubmit={handleSearch} className="w-full max-w-2xl">
            <div className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search for books, authors, or genres..."
                className="w-full px-6 py-4 pr-12 rounded-full text-gray-800 focus:outline-none focus:ring-4 focus:ring-amber-500"
              />
              <button
                type="submit"
                className="absolute right-2 top-2 bg-amber-700 hover:bg-amber-800 text-white p-2 rounded-full transition"
              >
                <FiSearch className="h-6 w-6" />
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Books Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-gray-800">
            {searchTerm ? 'Search Results' : 'Featured Books'}
          </h2>
          <button
            onClick={fetchBooks}
            className="bg-amber-700 hover:bg-amber-800 text-white px-6 py-2 rounded-lg font-medium transition"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-amber-700"></div>
          </div>
        ) : (
          <>
            {books.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {books.map((book) => (
                  <BookCard 
                    key={book._id} 
                    book={book} 
                    onLike={handleLikeUpdate}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-600 text-lg mb-4">No books found.</p>
                <button
                  onClick={fetchBooks}
                  className="bg-amber-700 hover:bg-amber-800 text-white px-6 py-2 rounded-lg"
                >
                  View All Books
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Home;
