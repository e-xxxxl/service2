// pages/Pricing.jsx
import { Check, ArrowRight, HelpCircle } from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar/Navbar";
import Footer from "../components/Footer/Footer";

const customerIncludes = [
  "Search and browse verified providers",
  "Message providers directly",
  "Receive and compare quotes",
  "Secure payment through Paystack",
  "Rate providers after a job",
];

const providerIncludes = [
  "Appear in customer search results",
  "Get messaged by customers directly",
  "Browse and apply to posted jobs",
  "Send quotes and get paid through Paystack",
  "Withdraw earnings to your bank account",
];

const faqs = [
  {
    q: "Do customers pay anything to use the platform?",
    a: "No. Searching, messaging, getting quotes, and paying providers is free for customers. You only ever pay the amount a provider quotes you for a job.",
  },
  {
    q: "What happens if I don't renew my subscription?",
    a: "Your profile stops appearing in search, customers can't start new conversations with you, and you lose access to the job board. Jobs you already have in progress aren't affected, you can still complete them and get paid.",
  },
  {
    q: "Does the platform take a cut of what I earn from jobs?",
    a: "Right now, no. You keep everything a customer pays you for a job, on top of your subscription. If that ever changes, we'll give providers notice before it does.",
  },
  {
    q: "How do I pay the subscription?",
    a: "Through Paystack, from your provider dashboard. It's a card payment, same as how customers pay for jobs.",
  },
];

export default function Pricing() {
  return (
    <div className="min-h-screen bg-[#F5F4F0]">
      <Navbar />
      <section className="relative bg-[#1E2420] text-white overflow-hidden">
        <div className="relative max-w-6xl mx-auto px-5 sm:px-8 pt-32 pb-20 md:pt-40 md:pb-28 text-center">
          <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-[12px] font-semibold uppercase tracking-wide text-white/80 mb-6 font-['IBM_Plex_Mono',monospace]">
            Pricing
          </span>
          <h1 className="text-[32px] md:text-[44px] font-bold leading-[1.1] mb-6 font-['Space_Grotesk',sans-serif] max-w-2xl mx-auto">
            Free for customers, simple for providers
          </h1>
          <p className="text-[16px] text-white/60 leading-relaxed max-w-xl mx-auto">
            No hidden charges, no surprise fees added to a job after the fact.
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-5 sm:px-8 -mt-10 relative z-10 pb-20 md:pb-28">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Customer plan */}
          <div className="bg-white rounded-2xl border border-[#E2E0D9] p-8 shadow-sm">
            <span className="text-[12px] font-semibold uppercase tracking-wide text-[#1E7A34] font-['IBM_Plex_Mono',monospace]">
              Customers
            </span>
            <div className="flex items-baseline gap-2 mt-3 mb-1">
              <span className="text-[40px] font-bold text-[#1E2420] font-['Space_Grotesk',sans-serif]">Free</span>
            </div>
            <p className="text-[14px] text-[#55605A] mb-6">Always free to use. You only pay the providers you hire.</p>
            <ul className="space-y-3 mb-8">
              {customerIncludes.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 text-[#1E7A34] flex-shrink-0 mt-0.5" />
                  <span className="text-[14px] text-[#1E2420]">{item}</span>
                </li>
              ))}
            </ul>
            <Link
              to="/signup"
              className="block text-center px-6 py-3 border border-[#E2E0D9] text-[#1E2420] rounded-xl text-[14px] font-semibold hover:bg-[#F7F6F2] transition-colors"
            >
              Find a provider
            </Link>
          </div>

          {/* Provider plan */}
          <div className="bg-[#1E2420] rounded-2xl p-8 shadow-sm relative overflow-hidden">
            <span className="text-[12px] font-semibold uppercase tracking-wide text-[#F0821E] font-['IBM_Plex_Mono',monospace]">
              Providers
            </span>
            <div className="flex items-baseline gap-2 mt-3 mb-1">
              <span className="text-[40px] font-bold text-white font-['Space_Grotesk',sans-serif]">₦10,000</span>
              <span className="text-[14px] text-white/50">/month</span>
            </div>
            <p className="text-[14px] text-white/60 mb-6">
              Keep 100% of what you earn from jobs. The subscription is what keeps you visible and contactable.
            </p>
            <ul className="space-y-3 mb-8">
              {providerIncludes.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 text-[#1E7A34] flex-shrink-0 mt-0.5" />
                  <span className="text-[14px] text-white/90">{item}</span>
                </li>
              ))}
            </ul>
            <Link
              to="/signup"
              className="block text-center px-6 py-3 bg-[#1E7A34] text-white rounded-xl text-[14px] font-semibold hover:bg-[#166B2C] transition-colors"
            >
              Become a provider
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-white py-20 md:py-28">
        <div className="max-w-3xl mx-auto px-5 sm:px-8">
          <div className="text-center mb-12">
            <span className="text-[12px] font-semibold uppercase tracking-wide text-[#1E7A34] font-['IBM_Plex_Mono',monospace]">
              Questions
            </span>
            <h2 className="text-[28px] md:text-[36px] font-bold text-[#1E2420] mt-3 font-['Space_Grotesk',sans-serif]">
              Common questions about pricing
            </h2>
          </div>
          <div className="space-y-6">
            {faqs.map((item) => (
              <div key={item.q} className="flex gap-4">
                <HelpCircle className="h-5 w-5 text-[#1E7A34] flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-[15px] font-semibold text-[#1E2420] mb-1.5">{item.q}</h3>
                  <p className="text-[14px] text-[#55605A] leading-relaxed">{item.a}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-20 md:py-28 text-center">
        <h2 className="text-[28px] md:text-[36px] font-bold text-[#1E2420] mb-4 font-['Space_Grotesk',sans-serif]">
          Ready to get started?
        </h2>
        <div className="flex items-center justify-center gap-4">
          <Link
            to="/signup"
            className="px-6 py-3 bg-[#1E7A34] text-white rounded-xl text-[14px] font-semibold hover:bg-[#166B2C] transition-colors inline-flex items-center gap-2"
          >
            Get started <ArrowRight className="h-4 w-4" />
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
