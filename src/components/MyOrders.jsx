import useBookContext from "../contexts/BookContext";
import { Link } from "react-router-dom";
import axios from "axios";
import { useState, useEffect } from "react";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const MyOrders = () => {
  const { allBooks } = useBookContext();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchProfile() {
      try {
        const res = await axios.get(`${BASE_URL}/profile`, {
          withCredentials: true,
        });

        setData(res.data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    }

    fetchProfile();
  }, []);

  if (loading) {
    return (
      <div className="text-center my-5">
        <div className="spinner-border text-success" role="status"></div>
        <p className="mt-3">Loading orders...</p>
      </div>
    );
  }

  if (error) {
    return <p className="text-center text-danger">Error: {error}</p>;
  }

  if (!data || !data.orders) {
    return <p>No orders found.</p>;
  }

  return (
    <div className="container py-4">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-5">
        <div>
          <h2 className="fw-bold mb-1">📦 My Orders</h2>
          <p className="text-muted mb-0">View all your purchased books</p>
        </div>

        <Link to="/profile" className="btn btn-dark rounded-pill px-4">
          ← Profile
        </Link>
      </div>

      {data.orders.length === 0 && (
        <div className="text-center py-5 border rounded-4 shadow-sm">
          <h3>No Orders Yet</h3>
          <p className="text-muted">
            Looks like you haven't purchased anything.
          </p>

          <Link to="/books" className="btn btn-primary rounded-pill px-4">
            Browse Books
          </Link>
        </div>
      )}

      {[...data.orders].reverse().map((order) => (
        <div
          key={order._id}
          className="card border-0 shadow-lg rounded-4 mb-5 overflow-hidden"
        >
          {/* Top */}
          <div className="bg-dark text-white p-4">
            <div className="row align-items-center">
              <div className="col-md-4">
                <small className="text-light">Order ID</small>
                <div className="fw-semibold">{order._id}</div>
              </div>

              <div className="col-md-4 text-md-center mt-3 mt-md-0">
                <small className="text-light">Ordered On</small>

                <div>
                  {new Date(order.orderedAt).toLocaleString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: true,
                  })}
                </div>
              </div>

              <div className="col-md-4 text-md-end mt-3 mt-md-0">
                <span
                  className={`badge fs-6 px-3 py-2 ${
                    order.status === "Delivered"
                      ? "bg-success"
                      : order.status === "Cancelled"
                        ? "bg-danger"
                        : order.status === "Shipped"
                          ? "bg-primary"
                          : "bg-warning text-dark"
                  }`}
                >
                  {order.status}
                </span>
              </div>
            </div>
          </div>

          <div className="card-body p-4">
            {/* Summary */}
            <div className="row text-center g-3 mb-4">
              <div className="col-md-4">
                <div className="border rounded-4 p-3 bg-light">
                  <h3 className="fw-bold">{order.totalItems}</h3>
                  <small className="text-muted">Total Items</small>
                </div>
              </div>

              <div className="col-md-4">
                <div className="border rounded-4 p-3 bg-light">
                  <h3 className="fw-bold text-success">₹{order.totalAmount}</h3>
                  <small className="text-muted">Paid Amount</small>
                </div>
              </div>

              <div className="col-md-4">
                <div className="border rounded-4 p-3 bg-light">
                  <h3 className="fw-bold">{order.items.length}</h3>
                  <small className="text-muted">Books</small>
                </div>
              </div>
            </div>

            {/* Address */}

            <div className="bg-light rounded-4 p-4 mb-4">
              <h5 className="fw-bold mb-3">📍 Delivery Address</h5>

              <div className="fw-semibold">{order.address.fullName}</div>

              <div>{order.address.phoneNumber}</div>

              <div>
                {order.address.houseNumber}, {order.address.street}
              </div>

              {order.address.landmark && (
                <div>Near {order.address.landmark}</div>
              )}

              <div>
                {order.address.city}, {order.address.state} -{" "}
                {order.address.pincode}
              </div>
            </div>

            <h5 className="fw-bold mb-4">Ordered Books</h5>

            {order.items.map((item) => {
              const book = allBooks.find((b) => b._id === item.bookId);

              return (
                <div
                  key={item.bookId}
                  className="card border-0 shadow-sm rounded-4 mb-3"
                >
                  <div className="row g-0 align-items-center">
                    <div className="col-auto p-3">
                      <img
                        src={book?.imageUrl}
                        alt={book?.title}
                        style={{
                          width: "90px",
                          height: "130px",
                          objectFit: "cover",
                          borderRadius: "12px",
                        }}
                      />
                    </div>

                    <div className="col">
                      <div className="card-body">
                        <h5 className="fw-bold mb-2">{book?.title}</h5>

                        <p className="text-muted mb-2">
                          Quantity : {item.quantity}
                        </p>

                        <h4 className="text-success fw-bold mb-0">
                          ₹{item.price}
                        </h4>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

export default MyOrders;
