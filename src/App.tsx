import React, { useState, useMemo, useEffect } from "react";
import Navbar from "./layout/Navbar";
import Home from "./pages/Home";
import OurStory from "./pages/OurStory";
import Products from "./pages/Products";
import ProductDetail from "./pages/ProductDetail";
import SalesAndDeliveryConditions from "./pages/SalesAndDeliveryConditions";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Footer from "./layout/Footer";
import { LanguageContext } from "./components/LanguageContext";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Success from "./components/Success";
import TrackOrder from "./pages/TrackOrder";
import { CartProvider } from "./components/CartContext";
import Modal from "./components/Modal";
import FloatingContactButton from "./components/FloatingContactButton";
import PrivateRoute from "./components/PrivateRoute";
import "./index.css";
import Gallery from "./pages/Gallery";
import { SHOP } from "./config";
import { initClarityIfConsented, trackEvent } from "./lib/analytics";

function App() {
  const [language, setLanguageState] = useState(() => {
    const savedLanguage = localStorage.getItem("gadHoneyLanguage");
    return savedLanguage === "en" ? "en" : "ar";
  });
  const setLanguage = (nextLanguage: string) => {
    const normalizedLanguage = nextLanguage === "en" ? "en" : "ar";
    localStorage.setItem("gadHoneyLanguage", normalizedLanguage);
    setLanguageState(normalizedLanguage);
  };
  const [cookieConsent, setCookieConsent] = useState(
    () => localStorage.getItem("cookieConsent") ?? ""
  );
  const location = useLocation();

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  }, [language]);

  useEffect(() => {
    initClarityIfConsented(cookieConsent);
  }, [cookieConsent]);

  useEffect(() => {
    trackEvent({
      eventName: "page_view",
      path: location.pathname || "/",
      metadata: {
        hasSearch: Boolean(location.search),
        title: typeof document !== "undefined" ? document.title : "Gad Honey",
      },
    });
  }, [location.pathname, location.search]);

  useEffect(() => {
    // React Router keeps the current viewport by default. Always begin a new
    // page at its useful starting point, including when a link is used in the footer.
    if (!location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    }
  }, [location.pathname, location.search, location.hash]);

  const contextValue = useMemo(
    () => ({ language, setLanguage }),
    [language, setLanguage]
  );

  return (
    <div className="flex flex-col min-h-screen">
      <CartProvider cookieConsent={cookieConsent}>
        <LanguageContext.Provider value={contextValue}>
          <Navbar />
          <div className="flex-grow">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/our-story" element={<OurStory />} />
              <Route path="/products" element={<Products />} />
              <Route path="/products/:productId" element={<ProductDetail />} />
              <Route path="/gallery" element={<Gallery />} />
              <Route
                path="/sales-and-delivery"
                element={<SalesAndDeliveryConditions />}
              />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              <Route
                path="/cart"
                element={SHOP ? <Cart /> : <Navigate to="/" replace />}
              />
              <Route
                path="/checkout"
                element={
                  SHOP ? (
                    <PrivateRoute
                      path="/checkout"
                      redirectTo="/"
                      element={<Checkout />}
                    />
                  ) : (
                    <Navigate to="/" replace />
                  )
                }
              />
              <Route
                path="/success"
                element={SHOP ? <Success /> : <Navigate to="/" replace />}
              />
              <Route
                path="/track-order"
                element={SHOP ? <TrackOrder /> : <Navigate to="/" replace />}
              />
              <Route
                path="/tuotteemme"
                element={<Navigate to="/products" replace />}
              />
              <Route
                path="/tarinamme"
                element={<Navigate to="/our-story" replace />}
              />
              <Route
                path="/galleria"
                element={<Navigate to="/gallery" replace />}
              />
              <Route
                path="/myyntiehdot"
                element={<Navigate to="/sales-and-delivery" replace />}
              />
              <Route
                path="/tietosuojaseloste"
                element={<Navigate to="/privacy-policy" replace />}
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
          {cookieConsent === "" && (
            <Modal
              onAccept={() => {
                setCookieConsent("true");
                localStorage.setItem("cookieConsent", "true");
              }}
              onReject={() => {
                setCookieConsent("false");
                localStorage.setItem("cookieConsent", "false");
              }}
            />
          )}
          <Footer />
          <FloatingContactButton />
        </LanguageContext.Provider>
      </CartProvider>
    </div>
  );
}

export default App;
