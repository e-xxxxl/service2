// components/ScrollToTop.jsx
//
// React Router doesn't reset scroll position on navigation - without this,
// clicking a link to a new page leaves you scrolled down wherever the
// previous page left off.
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export default function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}
