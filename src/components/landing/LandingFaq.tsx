import { useState } from 'react';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import { Minus, Plus } from 'lucide-react';

const FAQ_ITEMS = [
  {
    question: 'Does RetailIQ invent data or predictions?',
    answer:
      'No. Empty states stay blank with a dash until records exist, and AI figures are statistical estimates drawn from your recorded sales history. Estimates are shown in a separate iris-tinted layer so they are never mistaken for confirmed sales.',
  },
  {
    question: 'What can cashiers do compared with shop owners?',
    answer:
      'Cashiers get a fast billing workspace for POS checkout, Guest or saved-customer bills, and invoice downloads. Pricing changes, stock adjustments, purchases, expenses, and AI approvals stay with the Shop Owner role.',
  },
  {
    question: 'What does the AI layer actually use?',
    answer:
      'Only recorded sales history. It produces 7-day and 30-day demand estimates, loss and margin risk alerts, and discounted versus standard price comparisons. Recommendations never change prices or stock without explicit owner approval, and they never guarantee profit.',
  },
  {
    question: 'Can I still bill walk-in customers quickly?',
    answer:
      'Yes. Guest billing is the default at the counter, so a walk-in sale needs no customer profile. Scanning the same barcode again increases quantity, stock limits are guarded, duplicate submissions return the original invoice without deducting stock twice, and a PDF invoice can be downloaded after payment.',
  },
];

export function LandingFaq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const reduce = useReducedMotion();

  return (
    <div className="border-t border-line">
      {FAQ_ITEMS.map((item, index) => {
        const isOpen = openIndex === index;
        const panelId = `faq-panel-${index}`;
        const buttonId = `faq-button-${index}`;

        return (
          <div key={item.question} className="border-b border-line">
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : index)}
                className="w-full flex items-start justify-between gap-6 py-5 text-left cursor-pointer group"
              >
                <span className="text-[15px] sm:text-[16px] font-semibold text-ink leading-snug">
                  {item.question}
                </span>
                <span
                  className={`mt-0.5 inline-flex items-center justify-center w-7 h-7 rounded-full border shrink-0 transition-colors duration-150 ${
                    isOpen
                      ? 'border-sapphire bg-sapphire text-white'
                      : 'border-line bg-surface text-ink-muted group-hover:border-line-strong group-hover:text-ink'
                  }`}
                  aria-hidden="true"
                >
                  {isOpen ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                </span>
              </button>
            </h3>

            {reduce ? (
              isOpen && (
                <div id={panelId} role="region" aria-labelledby={buttonId} className="pb-6 pr-10">
                  <p className="text-[14px] leading-relaxed text-ink-muted max-w-[68ch]">
                    {item.answer}
                  </p>
                </div>
              )
            ) : (
              <AnimatePresence initial={false}>
                {isOpen && (
                  <m.div
                    key="content"
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <p className="pb-6 pr-10 text-[14px] leading-relaxed text-ink-muted max-w-[68ch]">
                      {item.answer}
                    </p>
                  </m.div>
                )}
              </AnimatePresence>
            )}
          </div>
        );
      })}
    </div>
  );
}
