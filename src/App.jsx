import React, { useEffect } from "react";
import {
  Routes,
  Route,
  Navigate,
  ScrollRestoration,
  useLocation,
  useParams,
} from "react-router-dom";
import { Suspense } from "react";

// Lazy-load components
const Card = React.lazy(() => import("./components/Card"));
const ProductDetail = React.lazy(() => import("./components/Details"));

// ErrorBoundary component
class ErrorBoundary extends React.Component {
  state = { hasError: false };

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Error caught by ErrorBoundary:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div>
          <h1>Something went wrong.</h1>
          <a href="/">Go back to home</a>
        </div>
      );
    }
    return this.props.children;
  }
}

// Custom hook for product ID validation
const useProtectedProductId = () => {
  const { id } = useParams();
  console.log("useParams called in useProtectedProductId with ID:", id); // Debug
  const isValidProductId = id &&
    (id.startsWith("escuela-") ||
     id.startsWith("dummy-") ||
     id.startsWith("fakestore-"));
  return isValidProductId ? id : null;
};

// Protected route component
const ProtectedProductRoute = ({ children }) => {
  console.log("Rendering ProtectedProductRoute"); // Debug
  const validId = useProtectedProductId();
  return validId ? children : <Navigate to="/" replace />;
};

const App = () => {
  const location = useLocation();

  useEffect(() => {
    console.log("useEffect for focus management triggered"); // Debug
    const mainContent = document.querySelector("main");
    if (mainContent) {
      mainContent.focus();
    }
  }, [location]);

  return (
    <main tabIndex={-1}>
      <Suspense fallback={<div>Loading app...</div>}>
        <ErrorBoundary>
          {/* <ScrollRestoration /> */}
          <Routes>
            <Route path="/" element={<Card />} />
            <Route
              path="/product/:id"
              element={
                <ProtectedProductRoute>
                  <ProductDetail />
                </ProtectedProductRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ErrorBoundary>
      </Suspense>
    </main>
  );
};

export default App;