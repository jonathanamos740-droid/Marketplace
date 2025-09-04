import React, { useEffect, useState, useMemo } from "react";
import "../components/Card.css";
import load from "../assets/kw5eELuhz1.gif";
import { useNavigate } from "react-router-dom";
import { FaStore, FaBell, FaInbox, FaShieldAlt, FaShoppingCart, FaMoneyBillWave, FaPlus } from "react-icons/fa";
import { FiSettings, FiChevronRight, FiSearch } from "react-icons/fi";

const Card = () => {
  const [data, setData] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const fallbackImage = "https://via.placeholder.com/150";

  const get_products = async () => {
    try {
      setLoading(true);
      setError(null);

      const [escuelaRes, dummyRes, fakeStoreRes] = await Promise.all([
        fetch("https://api.escuelajs.co/api/v1/products?offset=0&limit=50"),
        fetch("https://dummyjson.com/products?limit=50"),
        fetch("https://fakestoreapi.com/products"),
      ]);

      if (!escuelaRes.ok || !dummyRes.ok || !fakeStoreRes.ok) {
        throw new Error("One or more API requests failed");
      }

      const [escuelaData, dummyData, fakeStoreData] = await Promise.all([
        escuelaRes.json(),
        dummyRes.json(),
        fakeStoreRes.json(),
      ]);

      const dummyProducts = Array.isArray(dummyData.products) ? dummyData.products : [];
      const escuelaProducts = Array.isArray(escuelaData) ? escuelaData : [];
      const fakeStoreProducts = Array.isArray(fakeStoreData) ? fakeStoreData : [];

      if (!escuelaProducts.length && !dummyProducts.length && !fakeStoreProducts.length) {
        throw new Error("No valid product data received from any API");
      }

      const formattedEscuela = escuelaProducts.map((p) => ({
        id: `escuela-${p.id}`,
        api: "escuela",
        title: p.title || "Untitled Product",
        price: p.price || 0,
        image: p.images?.[0] || fallbackImage,
        location: p.category?.name || "Unknown",
        description: p.description || "No description available.",
      }));

      const formattedDummy = dummyProducts.map((p) => ({
        id: `dummy-${p.id}`,
        api: "dummy",
        title: p.title || "Untitled Product",
        price: p.price || 0,
        image: p.thumbnail || fallbackImage,
        location: p.category || "Unknown",
        description: p.description || "No description available.",
      }));

      const formattedFake = fakeStoreProducts.map((p) => ({
        id: `fakestore-${p.id}`,
        api: "fakestore",
        title: p.title || "Untitled Product",
        price: p.price || 0,
        image: p.image || fallbackImage,
        location: p.category || "Unknown",
        description: p.description || "No description available.",
      }));

      setData([...formattedEscuela, ...formattedDummy, ...formattedFake]);
    } catch (error) {
      setError("Failed to load products. Please try again.");
      console.error("An error occurred:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    get_products();
  }, []);

  const filteredProducts = useMemo(() => {
    return data.filter((product) => {
      const titleMatch = product.title.toLowerCase().includes(search.toLowerCase());
      const categoryMatch = product.location.toLowerCase().includes(search.toLowerCase());
      return titleMatch || categoryMatch;
    });
  }, [data, search]);

  return (
    <div className="marketplace-container">
      {/* Left Sidebar */}
      <div className="marketplace-sidebar">
        <div className="marketplace-title">
          <h1>Marketplace</h1>
          <button className="settings-btn" aria-label="Open settings">
            <FiSettings />
          </button>
        </div>

        <div className="search-container">
          {/* <FiSearch className="search-icon" aria-hidden="false" /> */}
          <input
            type="text"
            placeholder="Search Marketplace"
            className="search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search for products"
          />
        </div>

        <nav className="marketplace-nav">
          <div className="nav-item active">
            <FaStore className="nav-icon" aria-hidden="true" />
            <span>Browse all</span>
          </div>
          <div className="nav-item" onClick={() => console.log("Notifications clicked")}>
            <FaBell className="nav-icon" aria-hidden="true" />
            <span>Notifications</span>
          </div>
          <div className="nav-item" onClick={() => console.log("Inbox clicked")}>
            <FaInbox className="nav-icon" aria-hidden="true" />
            <span>Inbox</span>
          </div>
          <div className="nav-item" onClick={() => console.log("Marketplace access clicked")}>
            <FaShieldAlt className="nav-icon" aria-hidden="true" />
            <span>Marketplace access</span>
          </div>
          <div className="nav-item expandable" onClick={() => console.log("Buying clicked")}>
            <FaShoppingCart className="nav-icon" aria-hidden="true" />
            <span>Buying</span>
            <FiChevronRight className="expand-arrow" aria-hidden="true" />
          </div>
          <div className="nav-item expandable" onClick={() => console.log("Selling clicked")}>
            <FaMoneyBillWave className="nav-icon" aria-hidden="true" />
            <span>Selling</span>
            <FiChevronRight className="expand-arrow" aria-hidden="true" />
          </div>
        </nav>

        <button
          className="create-listing-btn"
          onClick={() => console.log("Create new listing clicked")}
          aria-label="Create new listing"
        >
          <FaPlus className="plus-icon" aria-hidden="true" /> Create new listing
        </button>
      </div>

      {/* Main Content */}
      <div className="marketplace-main">
        <div className="content-header">
          <h2>Today's picks</h2>
        </div>

        {error && <div className="error-message">{error}</div>}

        <div className="products-grid">
          {loading ? (
            <div className="loading-container">
              <img src={load} alt="Loading products" />
            </div>
          ) : filteredProducts.length > 0 ? (
            filteredProducts.map((product) => (
              <div
                className="product-card"
                key={product.id}
                onClick={() => navigate(`/product/${product.id}`)}
                style={{ cursor: "pointer" }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === "Enter" && navigate(`/product/${product.id}`)}
              >
                <img src={product.image} alt={product.title} />
                <div className="product-info">
                  <div className="product-price">$ {product.price}</div>
                  <div className="product-title">{product.title}</div>
                  <div className="product-location">{product.location}</div>
                </div>
              </div>
            ))
          ) : (
            <p>No products found for "{search}"</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Card;