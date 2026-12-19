import React, { useState, useMemo, useEffect } from "react";
import Navbar from "./layout/Navbar";
import Home from "./pages/Home";
import OurStory from "./pages/OurStory";
import Products from "./pages/Products";
import SalesAndDeliveryConditions from "./pages/SalesAndDeliveryConditions";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import Payment from "./Payment";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import Footer from "./layout/Footer";
import { LanguageContext } from "./components/LanguageContext";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Success from "./components/Success";
import { CartProvider } from "./components/CartContext";
import Modal from "./components/Modal";
import FloatingContactButton from "./components/FloatingContactButton";
import PrivateRoute from "./components/PrivateRoute";
import "./index.css";
import Gallery from "./pages/Gallery";
import { SHOP } from "./config";
import { initClarityIfConsented, trackEvent } from "./lib/analytics";

//* Call loadStripe outside of a component's render to avoid recreating the Stripe object on every render
const stripePromise = loadStripe(
  import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY ?? ""
);

function App() {
  const [language, setLanguage] = useState("ar");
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
            <Elements stripe={stripePromise}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/tarinamme" element={<OurStory />} />
                <Route path="/tuotteemme" element={<Products />} />
                <Route path="/galleria" element={<Gallery />} />
                <Route
                  path="/myyntiehdot"
                  element={<SalesAndDeliveryConditions />}
                />
                <Route path="/tietosuojaseloste" element={<PrivacyPolicy />} />
                <Route
                  path="/payment"
                  element={SHOP ? <Payment /> : <Navigate to="/" replace />}
                />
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
                {/* <Route
                                    path="/success"
                                    element={
                                        <PrivateRoute
                                            path="/success"
                                            redirectTo="/"
                                            element={<Success />}
                                        />
                                    }
                                /> */}
              </Routes>
            </Elements>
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
