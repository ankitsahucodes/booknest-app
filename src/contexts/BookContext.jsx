import { createContext, useEffect, useContext, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const BookContext = createContext();
const useBookContext = () => useContext(BookContext);

export function BookProvider({ children }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState([]);
  const [category, setCategory] = useState([]);
  const [sortOrder, setSortOrder] = useState("");
  const [wishlist, setWishlist] = useState([]);
  const [cart, setCart] = useState([]);
  const [rating, setRating] = useState(0);

  const [allBooks, setAllBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  const fetchUser = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/auth/me`, {
        withCredentials: true,
      });

      setUser(res.data);
      setIsAuthenticated(true);
    } catch (error) {
      setUser(null);
  setIsAuthenticated(false);

  setWishlist([]);
  setCart([]);
      
    } finally {
      setAuthLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        const response = await axios.get(`${BASE_URL}/books`);
        setAllBooks(response.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, []);

  const wishlistBooks = allBooks
    ? allBooks.filter((book) => wishlist.includes(book._id))
    : [];

  const cartFull = allBooks
    ? allBooks
        .filter((book) => cart.some((item) => item.bookId === book._id))
        .map((book) => ({
          ...book,
          quantity:
            cart.find((item) => item.bookId === book._id)?.quantity || 1,
        }))
    : [];

  useEffect(() => {
    if (allBooks.length === 0) return;

    let filtered = category.length
      ? allBooks.filter((book) => category.includes(book.category))
      : allBooks;

    if (rating > 0) {
      filtered = filtered.filter((book) => book.rating >= rating);
    }

    if (sortOrder === "lowToHigh") {
      filtered = [...filtered].sort((a, b) => a.price - b.price);
    } else if (sortOrder === "highToLow") {
      filtered = [...filtered].sort((a, b) => b.price - a.price);
    }

    if (searchTerm.trim() !== "") {
      filtered = filtered.filter(
        (book) =>
          book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          book.author.some((a) =>
            a.toLowerCase().includes(searchTerm.toLowerCase()),
          ),
      );
    }

    setFilter(filtered);
  }, [category, sortOrder, allBooks, rating, searchTerm]);

  useEffect(() => {
    async function fetchWishlist() {
      try {
        const response = await axios.get(`${BASE_URL}/wishlist`, {
          withCredentials: true,
        });

        setWishlist(response.data);
      } catch (error) {
        if (error.response?.status !== 401) {
          console.log(error);
        }
      }
    }

    fetchWishlist();
  }, []);

  useEffect(() => {
    async function fetchCart() {
      try {
        const response = await axios.get(`${BASE_URL}/cart`, {
          withCredentials: true,
        });

        setCart(response.data);
      } catch (error) {
        if (error.response?.status !== 401) {
          console.log(error);
        }
      }
    }

    fetchCart();
  }, []);

  async function handleAddToWishlist(bookId) {
    try {
      const response = await axios.post(
        `${BASE_URL}/wishlist`,
        { bookId },
        {
          withCredentials: true,
        },
      );

      setWishlist(response.data);
      toast.success("📚 Added to Wishlist");
    } catch (error) {
      if (error.response?.status === 401) {
        toast.info("Please login to continue.");

        setTimeout(() => {
          window.location.href = "/login";
        }, 1500);

        return;
      }
      console.log("Add to wishlist error:", error);
      toast.error("Failed to add to wishlist");
    }
  }

  async function handleAddToCart(bookId) {
    try {
      const response = await axios.post(
        `${BASE_URL}/cart`,
        {
          bookId,
          quantity: 1,
        },
        {
          withCredentials: true,
        },
      );

      setCart(response.data);
      toast.success("🛒 Added to Cart");
    } catch (error) {
      if (error.response?.status === 401) {
        toast.info("Please login to continue.");

        setTimeout(() => {
          window.location.href = "/login";
        }, 1500);

        return;
      }
      console.log("Add to cart error:", error);
      toast.error("Failed to add to cart");
    }
  }

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  function countBooksByCategory(categoryName) {
    return allBooks?.filter((book) => book.category === categoryName).length;
  }

  const totalMrp = cartFull?.reduce(
    (acc, curr) => acc + curr.mrp * curr.quantity,
    0,
  );
  const total = cartFull?.reduce(
    (acc, curr) => acc + curr.price * curr.quantity,
    0,
  );
  const totalItems = cartFull?.reduce((acc, curr) => acc + curr.quantity, 0);
  const deliveryCharges = total >= 500 ? 0 : 50;
  const totalAmount = total + deliveryCharges;
  const discount = cartFull?.reduce(
    (acc, curr) => acc + (curr.mrp - curr.price) * curr.quantity,
    0,
  );

  function categoryHandler(event) {
    let value = event.target.value;
    if (event.target.checked) {
      setCategory((prev) => [...prev, value]);
    } else {
      setCategory((prev) => prev.filter((c) => c !== value));
    }
  }

  async function removeFromWishlist(bookId) {
    try {
      const response = await axios.delete(`${BASE_URL}/wishlist`, {
        data: { bookId },
        withCredentials: true,
      });

      setWishlist(response.data);
      toast.success("💔 Removed from Wishlist");
    } catch (error) {
      console.log("Remove wishlist error:", error);
      toast.error("Failed to remove from wishlist");
    }
  }

  async function deleteFromCart(bookId) {
    try {
      const response = await axios.delete(`${BASE_URL}/cart`, {
        data: { bookId },
        withCredentials: true,
      });

      setCart(response.data);
      toast.success("❌ Removed from Cart");
    } catch (error) {
      console.log("Remove cart error:", error);
      toast.error("Failed to remove from cart");
    }
  }

  async function increaseQuantity(bookId) {
    try {
      const response = await axios.post(
        `${BASE_URL}/cart`,
        {
          bookId,
          quantity: 1,
        },
        {
          withCredentials: true,
        },
      );

      setCart(response.data);
      toast.success("Quantity Increased");
    } catch (error) {
      console.log("Increase error:", error);
      toast.error("Failed to increase quantity");
    }
  }

  async function decreaseQuantity(bookId) {
    try {
      const response = await axios.post(
        `${BASE_URL}/cart`,
        {
          bookId,
          quantity: -1,
        },
        {
          withCredentials: true,
        },
      );

      setCart(response.data);

      const item = response.data.find((i) => i.bookId === bookId);

      if (!item) {
        toast.error("❌ Removed from Cart");
      } else if (item.quantity < 1) {
        toast.error("❌ Removed from Cart");
      } else {
        toast.success("Quantity Decreased");
      }
    } catch (error) {
      console.log("Decrease error:", error);
      toast.error("Failed to decrease quantity");
    }
  }

  function handleClearFilters() {
    setCategory([]);
    setSortOrder("");
    setFilter(allBooks);
    setRating(0);
    setSearchTerm("");
  }

  const handleLogout = async () => {
    try {
      await axios.post(
        `${BASE_URL}/auth/logout`,
        {},
        {
          withCredentials: true,
        },
      );

     setUser(null);
    setIsAuthenticated(false);
    setWishlist([]);
    setCart([]);
    
      toast.success("Logged out successfully");
      setTimeout(() => {
        window.location.href = "/";
      }, 1500);
    } catch (error) {
      toast.error("Logout failed");
    }
  };

  return (
    <BookContext.Provider
      value={{
        data: filter,
        allBooks,
        loading,
        error,
        category,
        setCategory,
        countBooksByCategory,
        handleAddToWishlist,
        wishlistBooks,
        removeFromWishlist,
        categoryHandler,
        rating,
        setRating,
        sortOrder,
        setSortOrder,
        handleClearFilters,
        handleAddToCart,
        cart,
        setCart,
        cartFull,
        deleteFromCart,
        increaseQuantity,
        decreaseQuantity,
        handleSearch,
        searchTerm,
        setSearchTerm,
        totalMrp,
        total,
        totalItems,
        deliveryCharges,
        totalAmount,
        discount,
        user,
        isAuthenticated,
        authLoading,
        handleLogout,
        fetchUser,
      }}
    >
      {children}
    </BookContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export default useBookContext;
