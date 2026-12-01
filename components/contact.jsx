"use client";

import { useState } from "react";

export default function ContactFormSection({ selectedService = "", serviceName = "Trading Service" }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [service, setService] = useState(selectedService);
  const [message, setMessage] = useState("");

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSubmitted(false);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          service,
          message,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to send message.");
        setLoading(false);
        return;
      }

      setSubmitted(true);
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
      setTimeout(() => {
        setSubmitted(false);
      }, 4000);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-[14px] border border-[#806621] bg-[#14171d]/95 p-4 shadow-[0_0_45px_rgba(245,190,55,0.06)] sm:rounded-[18px] sm:p-8 lg:p-10">
      {/* SELECTED SERVICE */}
      {selectedService && (
        <div className="mb-6 flex items-center justify-between gap-3 rounded-[10px] border border-[#806621]/70 bg-[#201d13] px-4 py-3 sm:mb-8 sm:rounded-[12px] sm:px-5 sm:py-4">
          <div>
            <p className="text-[7px] font-bold uppercase tracking-[1.3px] text-[#8f97a5] sm:text-[9px] sm:tracking-[1.5px]">
              You&apos;re interested in
            </p>

            <p className="mt-1 text-[12px] font-bold text-[#f5c84c] sm:mt-2 sm:text-[15px]">
              {serviceName}
            </p>
          </div>

          <div className="flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-full border border-[#806621] bg-[#292313] text-[13px] text-[#f5c84c] sm:h-[38px] sm:w-[38px] sm:text-[16px]">
            ✓
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
        {/* NAME + EMAIL */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
          {/* NAME */}
          <div>
            <label
              htmlFor="name"
              className="mb-2 block text-[10px] font-medium text-[#c7cbd2] sm:text-[11px]"
            >
              Full Name
            </label>

            <input
              id="name"
              name="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className="h-[45px] w-full rounded-[8px] border border-white/[0.10] bg-[#0d1015] px-4 text-[12px] text-white outline-none transition-[border-color,box-shadow] duration-300 placeholder:text-[#555d69] focus:border-[#c99c2e] focus:shadow-[0_0_20px_rgba(245,190,55,0.08)] sm:h-[48px] sm:rounded-[9px] sm:text-[13px]"
            />
          </div>

          {/* EMAIL */}
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-[10px] font-medium text-[#c7cbd2] sm:text-[11px]"
            >
              Email Address
            </label>

            <input
              id="email"
              name="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="h-[45px] w-full rounded-[8px] border border-white/[0.10] bg-[#0d1015] px-4 text-[12px] text-white outline-none transition-[border-color,box-shadow] duration-300 placeholder:text-[#555d69] focus:border-[#c99c2e] focus:shadow-[0_0_20px_rgba(245,190,55,0.08)] sm:h-[48px] sm:rounded-[9px] sm:text-[13px]"
            />
          </div>
        </div>

        {/* PHONE + SERVICE */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
          {/* PHONE */}
          <div>
            <label
              htmlFor="phone"
              className="mb-2 block text-[10px] font-medium text-[#c7cbd2] sm:text-[11px]"
            >
              Phone / WhatsApp
            </label>

            <input
              id="phone"
              name="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+92 300 0000000"
              className="h-[45px] w-full rounded-[8px] border border-white/[0.10] bg-[#0d1015] px-4 text-[12px] text-white outline-none transition-[border-color,box-shadow] duration-300 placeholder:text-[#555d69] focus:border-[#c99c2e] focus:shadow-[0_0_20px_rgba(245,190,55,0.08)] sm:h-[48px] sm:rounded-[9px] sm:text-[13px]"
            />
          </div>

          {/* SERVICE */}
          <div>
            <label
              htmlFor="service"
              className="mb-2 block text-[10px] font-medium text-[#c7cbd2] sm:text-[11px]"
            >
              Interested In
            </label>

            <select
              id="service"
              name="service"
              value={service}
              onChange={(e) => setService(e.target.value)}
              className="h-[45px] w-full rounded-[8px] border border-white/[0.10] bg-[#0d1015] px-4 text-[12px] text-white outline-none transition-[border-color,box-shadow] duration-300 focus:border-[#c99c2e] focus:shadow-[0_0_20px_rgba(245,190,55,0.08)] sm:h-[48px] sm:rounded-[9px] sm:text-[13px]"
            >
              <option value="">Select a service</option>
              <option value="trading-journal">Trading Journal</option>
              <option value="vip-signals">VIP Signals</option>
              <option value="master-trader-course">Master Trader Course</option>
              <option value="trading-indicator">Trading Indicator</option>
            </select>
          </div>
        </div>

        {/* MESSAGE */}
        <div>
          <label
            htmlFor="message"
            className="mb-2 block text-[10px] font-medium text-[#c7cbd2] sm:text-[11px]"
          >
            Message
          </label>

          <textarea
            id="message"
            name="message"
            rows={5}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tell us how we can help..."
            className="w-full resize-none rounded-[8px] border border-white/[0.10] bg-[#0d1015] px-4 py-3 text-[12px] leading-6 text-white outline-none transition-[border-color,box-shadow] duration-300 placeholder:text-[#555d69] focus:border-[#c99c2e] focus:shadow-[0_0_20px_rgba(245,190,55,0.08)] sm:rounded-[9px] sm:py-4 sm:text-[13px]"
          />
        </div>

        {/* SUBMIT */}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-[9px] bg-gradient-to-r from-[#f5c33e] to-[#ffd778] py-[12px] text-[11px] font-bold text-[#111318] shadow-[0_8px_25px_rgba(245,190,55,0.12)] transition-[filter,box-shadow] duration-300 hover:brightness-110 hover:shadow-[0_0_30px_rgba(245,190,55,0.25)] disabled:opacity-60 sm:py-[14px] sm:text-[13px]"
        >
          {loading ? "Sending..." : "Send Message"}
        </button>

        {error && (
          <div className="rounded-[8px] border border-red-500/30 bg-red-500/10 px-4 py-3 text-center text-[12px] text-red-400">
            {error}
          </div>
        )}

        {submitted && (
          <div className="rounded-[8px] border border-[#3ac98b]/30 bg-[#10261d] px-4 py-3 text-center text-[12px] text-[#58e3a7]">
            Message submitted successfully! We&apos;ll get back to you soon.
          </div>
        )}
      </form>

      <p className="mt-3 text-center text-[8px] leading-5 text-[#666e7b] sm:mt-4 sm:text-[10px]">
        By submitting this form, you agree to be contacted regarding your
        selected service.
      </p>
    </div>
  );
}