import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const AddAddress = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get("edit");

  const [formData, setFormData] = useState({
    fullName: "",
    phoneNumber: "",
    houseNumber: "",
    street: "",
    city: "",
    landmark: "",
    state: "",
    pincode: "",
    country: "India",
  });

  useEffect(() => {
    if (!editId) return;

    async function loadAddress() {
      try {
        const res = await axios.get(`${BASE_URL}/address`, {
          withCredentials: true,
        });
        const data = res.data;

        const existing = data.find((addr) => addr._id === editId);

        if (existing) {
          setFormData(existing);
        }
      } catch (error) {
        console.log("Address load error:", error);
      }
    }

    loadAddress();
  }, [editId]);

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (formData.phoneNumber.length !== 10) {
      return toast.error("Phone number must be 10 digits!");
    }

    if (formData.pincode.length !== 6) {
      return toast.error("Pincode must be 6 digits!");
    }

    try {
      if (editId) {
        await axios.put(`${BASE_URL}/address/${editId}`, formData, {
          withCredentials: true,
        });
      } else {
        await axios.post(`${BASE_URL}/address`, formData, {
          withCredentials: true,
        });
      }

      toast.success(
        editId ? "✏️ Address updated!" : "✅ Address added Successfully!",
      );

      setTimeout(() => {
        navigate(-1);
      }, 1000);
    } catch (error) {
      console.log(error);
      toast.error("Something went wrong");
    }
  }

  return (
    <div className="container my-4">
      <Link className="btn btn-outline-secondary" onClick={() => navigate(-1)}>
        ← Back
      </Link>
      <title>Address | BookNest</title>

      <h3 className="mt-3">{editId ? "Edit Address" : "Add New Address"}</h3>

      <form onSubmit={handleSubmit} className="mt-3">
        <input
          type="text"
          name="fullName"
          placeholder="Full Name"
          className="form-control mb-2"
          value={formData.fullName}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="phoneNumber"
          placeholder="Phone Number"
          className="form-control mb-2"
          value={formData.phoneNumber}
          onChange={handleChange}
          maxLength={10}
          required
        />

        <input
          type="text"
          name="houseNumber"
          placeholder="House No."
          className="form-control mb-2"
          value={formData.houseNumber}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="street"
          placeholder="Street"
          className="form-control mb-2"
          value={formData.street}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="landmark"
          placeholder="Landmark (Optional)"
          className="form-control mb-2"
          value={formData.landmark}
          onChange={handleChange}
        />

        <input
          type="text"
          name="city"
          placeholder="City"
          className="form-control mb-2"
          value={formData.city}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="state"
          placeholder="State"
          className="form-control mb-2"
          value={formData.state}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="pincode"
          placeholder="Pincode"
          className="form-control mb-2"
          value={formData.pincode}
          onChange={handleChange}
          maxLength={6}
          required
        />

        <input
          type="text"
          name="country"
          className="form-control mb-2 bg-light"
          value={formData.country}
          readOnly
        />

        <button className="btn btn-primary w-100" type="submit">
          {editId ? "Update Address" : "Save Address"}
        </button>
      </form>
    </div>
  );
};

export default AddAddress;
