// components/GlobalWhatsAppButton.jsx
// Shows the floating WhatsApp button on every page except the dashboards,
// where it would float over in-app UI (chat, wallet, admin tables, etc).
import { useLocation } from "react-router-dom";
import WhatsAppButton from "./WhatsAppButton";

const HIDDEN_ON = ["/dashboard", "/provider-dashboard", "/admin/dashboard"];

export default function GlobalWhatsAppButton() {
  const { pathname } = useLocation();

  if (HIDDEN_ON.some((path) => pathname === path || pathname.startsWith(`${path}/`))) {
    return null;
  }

  return <WhatsAppButton />;
}
