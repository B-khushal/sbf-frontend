import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Leaf, Phone, Sparkles, Truck } from "lucide-react";
import { PlantCategorySeoConfig } from "@/data/plantSeoData";

interface PlantsSeoGuideProps {
  config: PlantCategorySeoConfig;
  renderH1?: boolean;
}

const PlantsSeoGuide: React.FC<PlantsSeoGuideProps> = ({
  config,
  renderH1 = true,
}) => {
  return (
    <section
      aria-label={`${config.h1} Guide`}
      className="mt-14 space-y-10"
    >
      {/* Primary Editorial Header */}
      <div className="bg-[#FFFDF9] rounded-3xl border border-emerald-100/90 p-6 sm:p-10 shadow-xs">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/70 text-emerald-800 text-[11px] sm:text-xs font-semibold tracking-wide uppercase mb-4">
            <Leaf className="w-3.5 h-3.5 text-emerald-600" />
            <span>{config.eyebrow}</span>
          </div>

          {renderH1 ? (
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-slate-900 tracking-tight mb-4">
              {config.h1}
            </h1>
          ) : (
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 tracking-tight mb-4">
              {config.h1}
            </h2>
          )}

          <p className="text-sm sm:text-base lg:text-lg text-slate-600 leading-relaxed">
            {config.intro}
          </p>
        </div>

        {/* Internal Linking Pill Navigation */}
        <nav
          aria-label="Explore plant collections"
          className="mt-8 pt-6 border-t border-emerald-100/80"
        >
          <div className="flex flex-wrap justify-center gap-2.5">
            {config.relatedLinks.map((link) => {
              const isCurrent = link.href === config.canonical;
              return (
                <Link
                  key={link.href}
                  to={link.href}
                  className={
                    isCurrent
                      ? "inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold bg-emerald-700 text-white shadow-xs"
                      : "inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-medium bg-white text-slate-700 border border-emerald-200/80 hover:border-emerald-400 hover:bg-emerald-50/70 hover:text-emerald-900 transition-colors"
                  }
                >
                  <span>{link.label}</span>
                  {!isCurrent && <ArrowRight className="w-3.5 h-3.5 opacity-60" />}
                </Link>
              );
            })}
          </div>
        </nav>
      </div>

      {/* Structured H2 & H3 SEO Content Sections */}
      <div className="space-y-6">
        {config.sections.map((section) => (
          <article
            key={section.h2}
            className="bg-white/95 backdrop-blur-xs rounded-3xl border border-stone-200/80 p-6 sm:p-8 shadow-xs"
          >
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 mb-3">
              {section.h2}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-4xl">
              {section.body}
            </p>

            {section.highlights && section.highlights.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
                {section.highlights.map((item) => (
                  <div
                    key={item.h3}
                    className="rounded-2xl bg-[#FAF8F5] border border-stone-200/70 p-4 sm:p-5 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <h3 className="text-base font-bold text-slate-900 mb-1.5">
                        {item.h3}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    {item.href && item.linkLabel && (
                      <Link
                        to={item.href}
                        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-emerald-700 hover:text-emerald-900 transition-colors mt-1"
                      >
                        <span>{item.linkLabel}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>

      {/* Plant Care & Delivery FAQs */}
      {config.faqs.length > 0 && (
        <div className="bg-[#FFFDF9] rounded-3xl border border-rose-100/90 p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-5 border-b border-rose-100">
            <div>
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
                Frequently Asked Questions About Buying Plants Online
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Practical guidance on plant sizes, indoor care, and doorstep delivery across Hyderabad &amp; Secunderabad.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200/70 px-3.5 py-2 rounded-full self-start sm:self-center">
              <Truck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Same-Day Local Hand Delivery</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
            {config.faqs.map((faq) => (
              <div
                key={faq.question}
                className="rounded-2xl bg-white border border-stone-200/75 p-5"
              >
                <h3 className="text-sm sm:text-base font-bold text-slate-900 mb-2">
                  {faq.question}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>

          {/* Direct Local Studio Assistance Strip */}
          <div className="mt-6 rounded-2xl bg-gradient-to-r from-emerald-50/80 via-[#FFFDF9] to-rose-50/70 border border-emerald-100 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">
                  Looking for custom planters, plant duos, or corporate plant hampers?
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Speak directly with our Mehdipatnam, Hyderabad studio for tailored indoor &amp; gifting plant recommendations.
                </p>
              </div>
            </div>
            <a
              href="tel:+919949683222"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <Phone className="w-4 h-4" />
              <span>Call +91 99496 83222</span>
            </a>
          </div>
        </div>
      )}
    </section>
  );
};

export default PlantsSeoGuide;
