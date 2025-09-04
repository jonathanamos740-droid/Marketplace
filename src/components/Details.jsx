import { useEffect, useState } from "react";
import "../components/Details.css";
import { useParams } from "react-router-dom";

const API_CONFIG = {
  "escuela-": (id) => `https://api.escuelajs.co/api/v1/products/${id}`,
  "dummy-": (id) => `https://dummyjson.com/products/${id}`,
  "fakestore-": (id) => `https://fakestoreapi.com/products/${id}`,
};

export default function Details() {
  const [one_data, setOneData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { id } = useParams();

  useEffect(() => {
    setLoading(true);
    get_single_product();
  }, [id]);

  const get_single_product = async () => {
    const prefix = Object.keys(API_CONFIG).find((key) => id.startsWith(key));
    if (!prefix) {
      setError("Invalid product ID format");
      setLoading(false);
      return;
    }

    const realId = id.replace(prefix, "");
    const apiUrl = API_CONFIG[prefix](realId);

    try {
      const res = await fetch(apiUrl);
      if (!res.ok) {
        throw new Error("Failed to fetch product data");
      }
      const data = await res.json();
      if (!data || !data.title || !data.price) {
        throw new Error("Invalid product data received");
      }
      setOneData({
        id,
        title: data.title,
        price: data.price,
        image: data.images?.[0] || data.thumbnail || data.image || "",
        category: data.category?.name || data.category || "Unknown",
        description: data.description || "No description available",
        rating: data.rating || { rate: 0, count: 0 },
      });
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  if (!one_data) {
    return <div>No product data available</div>;
  }

  return (
    <div className="product-detail-container">
      <div className="product-detail-wrapper">
        <div className="product-image-section">
          <img
            src={one_data.image}
            alt={one_data.title}
            className="product-image"
          />
        </div>

        <div className="product-info-section">
          <div className="product-category">{one_data.category}</div>

          <h1 className="product-title">{one_data.title}</h1>

          <div className="product-rating">
            <div className="stars">
              {[...Array(5)].map((_, i) => (
                <span
                  key={i}
                  className={`star ${
                    one_data.rating && i < Math.round(one_data.rating.rate)
                      ? "filled"
                      : ""
                  }`}
                >
                  ★
                </span>
              ))}
            </div>
            <span className="rating-text">
              {one_data.rating
                ? `${one_data.rating.rate} (${one_data.rating.count} reviews)`
                : "No ratings"}
            </span>
          </div>

          <div className="product-price">${one_data.price}</div>

          <div className="product-descriptions">
            <p>{one_data.description}</p>
          </div>

          <div className="product-actions">
            <button
              className="add-to-cart-btn"
              onClick={() => console.log("Add to cart clicked", one_data)}
            >
              Add to Cart
            </button>
            <button
              className="buy-now-btn"
              onClick={() => console.log("Buy now clicked", one_data)}
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}