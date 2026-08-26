// pages/ProviderGuide.jsx
import { MessageCircle, Lock, FileText, Bell, AlertTriangle, CheckCircle2, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar/Navbar";
import Footer from "../components/Footer/Footer";

const rules = [
  {
    icon: Lock,
    title: "Contact details stay hidden until payment",
    description: "Your phone number and email are never shown to a customer, even after they message you. They unlock automatically inside the conversation once the customer pays a quote, and not before.",
  },
  {
    icon: AlertTriangle,
    title: "Don't try to share contact info in chat",
    description: "Messages are checked for phone numbers and email addresses. If one slips through and you're caught arranging payment off the platform, it puts your account at risk.",
  },
  {
    icon: FileText,
    title: "Quotes need a real breakdown",
    description: "When you send a price, split it into workmanship, materials, and other costs if there are any. Customers see this breakdown before they decide, so vague numbers tend to get fewer acceptances.",
  },
  {
    icon: Bell,
    title: "You'll get notified in real time",
    description: "New messages, quote acceptances, and payments all trigger a notification and a live update in your dashboard. You don't need to keep refreshing to see what's happening.",
  },
  {
    icon: CheckCircle2,
    title: "Marking a job complete isn't the final step",
    description: "When you mark a job done, the customer gets asked to confirm it. Your payout for the remaining 40% of the workmanship fee only clears once they confirm, so let them know to check the job before you close it out.",
  },
];

export default function ProviderGuide() {
  return (
    <div className="min-h-screen bg-[#F5F4F0]">
      <Navbar />
      <section className="relative bg-[#1E2420] text-white overflow-hidden">
        <div className="relative max-w-6xl mx-auto px-5 sm:px-8 pt-32 pb-20 md:pt-40 md:pb-28">
          <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-[12px] font-semibold uppercase tracking-wide text-white/80 mb-6 font-['IBM_Plex_Mono',monospace]">
            For providers
          </span>
          <h1 className="text-[32px] md:text-[44px] font-bold leading-[1.1] mb-6 font-['Space_Grotesk',sans-serif] max-w-2xl">
            How messaging works on 9jaTradiesPages
          </h1>
          <p className="text-[16px] text-white/60 leading-relaxed max-w-xl">
            A few things worth knowing before you start replying to customers.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-16 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {rules.map((rule) => {
            const Icon = rule.icon;
            return (
              <div key={rule.title} className="bg-white rounded-xl border border-[#E2E0D9] p-6">
                <div className="h-11 w-11 rounded-xl bg-[#1E7A34]/10 flex items-center justify-center mb-4">
                  <Icon className="h-5 w-5 text-[#1E7A34]" />
                </div>
                <h3 className="text-[16px] font-semibold text-[#1E2420] mb-2 font-['Space_Grotesk',sans-serif]">
                  {rule.title}
                </h3>
                <p className="text-[14px] text-[#55605A] leading-relaxed">
                  {rule.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="bg-white py-16 md:py-20">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
            <div className="flex-shrink-0 h-16 w-16 rounded-2xl bg-[#F0821E]/10 flex items-center justify-center">
              <MessageCircle className="h-8 w-8 text-[#F0821E]" />
            </div>
            <div>
              <h2 className="text-[24px] md:text-[28px] font-bold text-[#1E2420] mb-3 font-['Space_Grotesk',sans-serif]">
                A typical conversation, start to finish
              </h2>
              <p className="text-[14px] text-[#55605A] leading-relaxed">
                A customer finds you in search and sends the first message describing what they need. You reply and ask
                any questions that help you scope the job properly. Once you know what's involved, you send a quote
                with workmanship, materials, and other costs listed separately. The customer accepts and pays through
                Paystack. As soon as that payment clears, your contact details unlock inside that conversation, the job
                moves to active, and you can start the work. When it's done, you mark it complete and the customer
                confirms on their end before it's fully closed out.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-20 md:py-28 text-center">
        <h2 className="text-[28px] md:text-[36px] font-bold text-[#1E2420] mb-4 font-['Space_Grotesk',sans-serif]">
          Ready to start replying to customers?
        </h2>
        <p className="text-[16px] text-[#55605A] mb-8 max-w-md mx-auto">
          Set up your profile and get verified to appear in search.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link
            to="/signup"
            className="px-6 py-3 bg-[#1E7A34] text-white rounded-xl text-[14px] font-semibold hover:bg-[#166B2C] transition-colors inline-flex items-center gap-2"
          >
            Create your profile <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/how-it-works"
            className="px-6 py-3 border border-[#E2E0D9] text-[#1E2420] rounded-xl text-[14px] font-semibold hover:bg-[#F7F6F2] transition-colors"
          >
            See how it works
          </Link>
        </div>
      </section>
      <Footer />
    </div>
  );
}
