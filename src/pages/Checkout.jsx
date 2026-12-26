import { Link, useNavigate } from "react-router-dom";
import OrderSummary from "../components/OrderSummary";
import { toast } from "react-toastify";
import { useEffect, useState } from "react";
import useBookContext from "../contexts/BookContext";
import axios from "axios";
const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const Checkout = () => {
  const { cart, setCart, allBooks, totalItems, totalAmount } = useBookContext();
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchAddresses() {
      try {
        const res = await axios.get(`${BASE_URL}/address`, {
          withCredentials: true,
        });

        setAddresses(res.data);
      } catch (error) {
        console.log("Address fetch error:", error);
      }
    }

    fetchAddresses();
  }, []);

  async function handlePlaceOrder() {
    if (!selectedAddress) {
      return toast.error(
        "⚠️ Please select an address before placing the order!",
        {
          position: "top-center",
          autoClose: 1500,
          theme: "dark",
        },
      );
    }

    const address = addresses.find((a) => a._id === selectedAddress);

    const { _id, ...selectedAddr } = address;

    const orderData = {
      items: cart.map((item) => ({
        bookId: item.bookId,
        quantity: item.quantity,
        price: allBooks.find((b) => b._id === item.bookId)?.price,
      })),
      totalItems,
      totalAmount,
      address: selectedAddr,
    };

    try {
      await axios.post(`${BASE_URL}/order/order-placed`, orderData, {
        withCredentials: true,
      });

      toast.success("🎉 Order Placed Successfully!");

      setCart([]);
      navigate("/orders");
    } catch (error) {
      console.log(error);
      toast.error("Failed to place order!");
    }
  }

  const handleDeleteAddress = async (addressId) => {
    try {
      const res = await axios.delete(`${BASE_URL}/address/${addressId}`, {
        withCredentials: true,
      });

      setAddresses(res.data);
      toast.success("Address deleted");
    } catch (error) {
      console.log(error);
      toast.error("Failed to delete address");
    }
  };

  return (
    <>
      <div className="container mt-5">
        <title>Checkout | BookNest</title>
        <Link to="/cart" className="btn btn-outline-secondary">
          ← Back to Cart
        </Link>

        <h4 className="mt-4">Select Delivery Address</h4>

        <div>
          {addresses.length === 0 && (
            <div className="alert alert-warning mt-3">
              No addresses saved. Please add an address.
            </div>
          )}

          {addresses.map((addr) => (
            <div className="card my-3" key={addr._id}>
              <label>
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start flex-column flex-md-row">
                    {/* Address */}
                    <div className="d-flex">
                      <input
                        type="radio"
                        className="form-check-input mt-1 me-3"
                        name="address"
                        checked={selectedAddress === addr._id}
                        onChange={() => setSelectedAddress(addr._id)}
                      />

                      <div>
                        <h6 className="fw-bold mb-1">{addr.fullName}</h6>

                        <p className="mb-1">📞 {addr.phoneNumber}</p>

                        <p className="mb-1">
                          {addr.houseNumber}, {addr.street}
                        </p>

                        {addr.landmark && (
                          <p className="mb-1">Near {addr.landmark}</p>
                        )}

                        <p className="mb-0">
                          {addr.city}, {addr.state}, {addr.country} -{" "}
                          {addr.pincode}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 mt-md-0 d-flex">
                      <button
                        className="btn btn-warning btn-sm me-2"
                        onClick={() =>
                          navigate(`/add-address?edit=${addr._id}`)
                        }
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
              </label>
            </div>
          ))}

          <Link to="/add-address" className="btn btn-outline-primary mb-3">
            + Add New Address
          </Link>
        </div>

        <div className="py-5">
          <OrderSummary />
        </div>

        <div className="mb-5">
          <button
            id="placeOrderBtn"
            onClick={handlePlaceOrder}
            className="btn btn-success d-grid gap-2 col-6 mx-auto"
          >
            Place Order
          </button>
        </div>
      </div>
    </>
  );
};

export default Checkout;
