import { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Do QR codes created with PureQR ever expire?',
    answer:
      'No. PureQR generates 100% static QR codes, meaning your link or data is encoded directly into the pattern. They work forever with no scan limits and never require a subscription.',
  },
  {
    question: 'Is PureQR really free with no sign-up or watermark?',
    answer:
      'Yes. You can create unlimited QR codes, customize colors and logos, and download high-resolution PNG (up to 2048px) or vector SVG files completely free—without creating an account or seeing any watermarks.',
  },
  {
    question: 'Is my data private and safe?',
    answer:
      '100% private. Everything runs locally inside your browser. Your links, Wi-Fi passwords, UPI IDs, and contact details are never uploaded to or stored on any server.',
  },
  {
    question: 'How do I create a free UPI QR code for payments?',
    answer:
      "Select the 'UPI Pay' tab in Step 1, enter your UPI ID (VPA), payee name, and an optional fixed amount. Your scannable UPI QR code is generated instantly and works with GPay, PhonePe, Paytm, and BHIM.",
  },
  {
    question: 'Should I download PNG or SVG for printing?',
    answer:
      'For websites or social media, 512px or 1024px PNG works great. For business cards, posters, menus, or packaging, download the SVG (Vector) format or 2048px PNG so it stays razor-sharp at any print size.',
  },
  {
    question: 'Why does PureQR show a contrast score?',
    answer:
      'QR scanners need clear contrast between the foreground dots and background to scan reliably. Our built-in contrast checker alerts you in real time so you never print an unscannable QR code.',
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleItem = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section
      aria-labelledby="faq-heading"
      className="max-w-6xl w-full mx-auto px-3 sm:px-6 pb-4"
    >
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.06)]">
        <div className="mb-4 flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 inline-flex items-center justify-center shrink-0">
            <HelpCircle className="w-4 h-4" aria-hidden="true" />
          </span>
          <h2
            id="faq-heading"
            className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900"
          >
            Frequently Asked Questions
          </h2>
        </div>

        <div className="divide-y divide-slate-100">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            const panelId = `faq-panel-${idx}`;
            const buttonId = `faq-button-${idx}`;

            return (
              <div key={item.question} className="py-1">
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleItem(idx)}
                  className="w-full min-h-[52px] py-3 text-left flex items-center justify-between gap-4 cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-xl px-1"
                >
                  <span className="text-sm sm:text-[15px] font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-blue-600' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {isOpen && (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className="px-1 pb-3.5 pt-0.5 text-sm text-slate-600 leading-relaxed max-w-3xl"
                  >
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
