// pages/HowItWorks.jsx
import { useState } from "react";
import { Search, MessageCircle, FileText, CreditCard, CheckCircle2, Star, UserPlus, ShieldCheck, Briefcase, Play, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar/Navbar";
import Footer from "../components/Footer/Footer";

// Paste the finished onboarding video links here once they exist. Leave
// empty and the page shows a "coming soon" card instead of a broken embed.
const CUSTOMER_DEMO_VIDEO_URL = "";
const PROVIDER_DEMO_VIDEO_URL = "";

const customerSteps = [
  {
    icon: Search,
    title: "Search for a provider",
    description: "Pick a service category and your state and city. Only verified, subscribed providers show up in results, so you're not scrolling through dead profiles.",
  },
  {
    icon: MessageCircle,
    title: "Message them directly",
    description: "Explain the job in the chat. Everything stays on the platform until payment, so no phone numbers or emails need to be shared upfront.",
  },
  {
    icon: FileText,
    title: "Get a quote",
    description: "The provider sends a breakdown covering workmanship, materials, and any other costs. You can accept it or keep talking if something needs adjusting.",
  },
  {
    icon: CreditCard,
    title: "Pay securely",
    description: "Payment goes through Paystack. Once it's confirmed, the provider's phone number and email unlock inside your conversation and the job moves to active.",
  },
  {
    icon: CheckCircle2,
    title: "Confirm when it's done",
    description: "When the provider marks the job complete, you get a notification to confirm it. If something's off, you can flag it before confirming.",
  },
  {
    icon: Star,
    title: "Leave a rating",
    description: "Rate the job once it's confirmed. Your rating shows up on the provider's profile and helps the next customer decide.",
  },
];

const providerSteps = [
  {
    icon: UserPlus,
    title: "Create your profile",
    description: "Sign up, pick your service category, and add your NIN and a selfie for verification. An admin reviews this before you go live.",
  },
  {
    icon: ShieldCheck,
    title: "Subscribe to go visible",
    description: "Once approved, you need an active subscription to show up in search, get contacted, or use the job board. It renews monthly.",
  },
  {
    icon: MessageCircle,
    title: "Reply to customers",
    description: "Customers message you first with what they need. You can also browse the job board and apply to jobs customers have posted.",
  },
  {
    icon: FileText,
    title: "Send a quote",
    description: "Break the price down into workmanship, materials, and other costs. The customer sees exactly what they're paying for before they accept.",
  },
  {
    icon: CreditCard,
    title: "Get paid, start the job",
    description: "Once the customer pays, materials and other costs land in your wallet in full straight away. 60% of the workmanship fee is available immediately too, the remaining 40% releases once the customer confirms the job is done.",
  },
  {
    icon: Briefcase,
    title: "Withdraw your earnings",
    description: "Add your bank details once, verified through Paystack so the name matches. From there you can request withdrawals from your wallet whenever you're ready.",
  },
];

function DemoVideo({ url, label }) {
  if (!url) {
    return (
      <div className="aspect-video rounded-2xl border border-dashed border-[#D8D5CB] bg-white flex flex-col items-center justify-center text-center px-6">
        <div className="h-14 w-14 rounded-full bg-[#1E7A34]/10 flex items-center justify-center mb-4">
          <Play className="h-6 w-6 text-[#1E7A34]" />
        </div>
        <p className="text-[14px] font-semibold text-[#1E2420]">{label} video coming soon</p>
        <p className="text-[13px] text-[#9A9488] mt-1">We're putting together a short walkthrough.</p>
      </div>
    );
  }
  return (
    <div className="aspect-video rounded-2xl overflow-hidden border border-[#E2E0D9]">
      <iframe
        src={url}
        title={`${label} demo video`}
        className="w-full h-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
}

export default function HowItWorks() {
  const [tab, setTab] = useState("customer");
  const steps = tab === "customer" ? customerSteps : providerSteps;
  const videoUrl = tab === "customer" ? CUSTOMER_DEMO_VIDEO_URL : PROVIDER_DEMO_VIDEO_URL;

  return (
    <div className="min-h-screen bg-[#F5F4F0]">
      <Navbar />
      <section className="relative bg-[#1E2420] text-white overflow-hidden">
        <div className="relative max-w-6xl mx-auto px-5 sm:px-8 pt-32 pb-20 md:pt-40 md:pb-28">
          <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-[12px] font-semibold uppercase tracking-wide text-white/80 mb-6 font-['IBM_Plex_Mono',monospace]">
            How it works
          </span>
          <h1 className="text-[32px] md:text-[44px] font-bold leading-[1.1] mb-6 font-['Space_Grotesk',sans-serif] max-w-2xl">
            From search to a finished job, here's the whole process
          </h1>
          <p className="text-[16px] text-white/60 leading-relaxed max-w-xl">
            The steps look different depending on whether you're hiring or offering services. Pick a tab below to see your side.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 sm:px-8 -mt-10 relative z-10">
        <div className="bg-white rounded-2xl border border-[#E2E0D9] p-2 flex gap-2 max-w-sm shadow-sm">
          <button
            onClick={() => setTab("customer")}
            className={`flex-1 rounded-xl px-4 py-3 text-[14px] font-semibold transition-colors ${tab === "customer" ? "bg-[#1E7A34] text-white" : "text-[#55605A] hover:bg-[#F7F6F2]"}`}
          >
            I'm hiring
          </button>
          <button
            onClick={() => setTab("provider")}
            className={`flex-1 rounded-xl px-4 py-3 text-[14px] font-semibold transition-colors ${tab === "provider" ? "bg-[#1E7A34] text-white" : "text-[#55605A] hover:bg-[#F7F6F2]"}`}
          >
            I provide a service
          </button>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-16 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">
          <div className="space-y-8">
            {steps.map((step, i) => {
              const Icon = step.icon;
              return (
                <div key={step.title} className="flex gap-4">
                  <div className="flex-shrink-0 flex flex-col items-center">
                    <div className="h-11 w-11 rounded-xl bg-[#1E7A34]/10 flex items-center justify-center">
                      <Icon className="h-5 w-5 text-[#1E7A34]" />
                    </div>
                    {i < steps.length - 1 && <div className="w-px flex-1 bg-[#E2E0D9] mt-2" />}
                  </div>
                  <div className="pb-2">
                    <h3 className="text-[16px] font-semibold text-[#1E2420] font-['Space_Grotesk',sans-serif]">
                      {step.title}
                    </h3>
                    <p className="text-[14px] text-[#55605A] leading-relaxed mt-1.5">
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="lg:sticky lg:top-28">
            <DemoVideo url={videoUrl} label={tab === "customer" ? "Customer" : "Provider"} />
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-20 md:py-28 text-center">
        <h2 className="text-[28px] md:text-[36px] font-bold text-[#1E2420] mb-4 font-['Space_Grotesk',sans-serif]">
          Ready to get started?
        </h2>
        <p className="text-[16px] text-[#55605A] mb-8 max-w-md mx-auto">
          Sign up as a customer looking for help, or as a provider offering your skills.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link
            to="/signup"
            className="px-6 py-3 bg-[#1E7A34] text-white rounded-xl text-[14px] font-semibold hover:bg-[#166B2C] transition-colors inline-flex items-center gap-2"
          >
            Get started <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/login"
            className="px-6 py-3 border border-[#E2E0D9] text-[#1E2420] rounded-xl text-[14px] font-semibold hover:bg-white transition-colors"
          >
            Sign in
          </Link>
        </div>
      </section>
      <Footer />
    </div>
  );
}
