// components/WhatsAppButton.jsx
// Floating button, fixed to the bottom-right corner, opens a WhatsApp chat.
import WhatsAppIcon from "./icons/WhatsAppIcon";

const WHATSAPP_NUMBER = "2348063869214"; // +234 806 386 9214

export default function WhatsAppButton() {
  return (
    <a
      href={`https://wa.me/${WHATSAPP_NUMBER}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-5 right-5 z-40 h-14 w-14 rounded-full bg-[#25D366] text-white shadow-lg flex items-center justify-center hover:bg-[#20BD5A] transition-colors"
    >
      <WhatsAppIcon width={26} height={26} />
    </a>
  );
}
