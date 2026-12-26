import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import axios from "axios";
import useBookContext from "../contexts/BookContext";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const UserProfile = () => {
  const { handleLogout } = useBookContext();
  const [addresses, setAddresses] = useState([]);
  const navigate = useNavigate();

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

  useEffect(() => {
    async function fetchAddresses() {
      try {
        const res = await axios.get(`${BASE_URL}/address`, {
          withCredentials: true,
        });

        setAddresses(res.data);
      } catch (error) {
        console.log(error);
      }
    }

    fetchAddresses();
  }, []);

  const handleDeleteAddress = async (addressId) => {
    try {
      const res = await axios.delete(`${BASE_URL}/address/${addressId}`, {
        withCredentials: true,
      });

      setAddresses(res.data);
      toast.success("Address deleted");
    } catch (error) {
      toast.error("Failed to delete address");
    }
  };

  if (loading) {
    return (
      <div className="text-center my-5">
        <div className="spinner-border text-primary"></div>
        <p className="mt-3">Loading profile...</p>
      </div>
    );
  }

  if (error) {
    return <h5 className="text-danger text-center mt-5">{error}</h5>;
  }

  return (
    <div className="container py-5">
      <div className="card shadow-lg border-0 mb-4">
        <div className="card-body">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-center">
            <div className="d-flex flex-column flex-sm-row align-items-center text-center text-sm-start">
              <div
                className="bg-primary text-white rounded-circle d-flex justify-content-center align-items-center mb-3 mb-sm-0"
                style={{
                  width: "70px",
                  height: "70px",
                  fontSize: "30px",
                  fontWeight: "bold",
                  flexShrink: 0,
                }}
              >
                {data.name.charAt(0).toUpperCase()}
              </div>
              <title>Profile | BookNest</title>

              <div className="ms-sm-3">
                <h4 className="mb-1">{data.name}</h4>
                <p className="text-muted mb-0">{data.email}</p>
              </div>
            </div>

            <button
              className="btn btn-outline-danger mt-3 mt-md-0"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-3">
          <div className="card text-center shadow-sm">
            <div className="card-body">
              <h3>{data.orders.length}</h3>
              <p className="mb-0">Orders</p>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card text-center shadow-sm">
            <div className="card-body">
              <h3>{data.cart.length}</h3>
              <p className="mb-0">Cart</p>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card text-center shadow-sm">
            <div className="card-body">
              <h3>{data.wishlist.length}</h3>
              <p className="mb-0">Wishlist</p>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card text-center shadow-sm">
            <div className="card-body">
              <h3>{addresses.length}</h3>
              <p className="mb-0">Addresses</p>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-header bg-white d-flex flex-column flex-md-row justify-content-between align-items-center">
          <h4 className="mb-3 mb-md-0 text-center text-md-start">
            📍 Saved Addresses
          </h4>

          <Link to="/add-address" className="btn btn-primary btn-sm">
            + Add Address
          </Link>
        </div>

        <div className="card-body">
          {addresses.length === 0 && (
            <div className="alert alert-warning">No saved address.</div>
          )}

          {addresses.map((addr) => (
            <div key={addr._id} className="card mb-3 ">
              <div className="mb-3">
                <div className="card-body">
                  <h5>{addr.fullName}</h5>

                  <p className="mb-1">📞 {addr.phoneNumber}</p>

                  <p className="mb-1">
                    {addr.houseNumber}, {addr.street}
                  </p>

                  {addr.landmark && <p className="mb-1">{addr.landmark}</p>}

                  <p>
                    {addr.city}, {addr.state}, {addr.country} - {addr.pincode}
                  </p>

                  <div className="text-end">
                    <button
                      className="btn btn-warning btn-sm me-2"
                      onClick={() => navigate(`/add-address?edit=${addr._id}`)}
                    >
                      Edit
                    </button>

                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDeleteAddress(addr._id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="row mt-4 g-3">
        <div className="col-md-4">
          <Link className="btn btn-primary w-100" to="/orders">
            📦 My Orders
          </Link>
        </div>

        <div className="col-md-4">
          <Link className="btn btn-success w-100" to="/wishlist">
            ❤️ Wishlist
          </Link>
        </div>

        <div className="col-md-4">
          <Link className="btn btn-dark w-100" to="/cart">
            🛒 Cart
          </Link>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
