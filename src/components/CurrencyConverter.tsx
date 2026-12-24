import React, { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRightLeft, DollarSign, ChevronDown } from 'lucide-react';
import { CurrencyCode, useCurrency } from '@/contexts/CurrencyContext';
import { Button } from '@/components/ui/button';

const CURRENCY_LABEL: Record<CurrencyCode, string> = {
  INR: '₹ INR',
  USD: '$ USD',
  AED: 'AED',
  EUR: '€ EUR',
  GBP: '£ GBP'
};

const CurrencyConverter: React.FC<{ className?: string; darkSurface?: boolean }> = ({
  className,
  darkSurface = false,
}) => {
  const { currency, setCurrency } = useCurrency();
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleSelectCurrency = (nextCurrency: CurrencyCode) => {
    setCurrency(nextCurrency);
    setIsOpen(false);
  };

  return (
    <div ref={wrapperRef} className={`relative dropdown-container ${className || ''}`}>
      <Button
        variant="outline"
        size="sm"
        aria-label={`Change currency, current ${currency}`}
        className={
          darkSurface
            ? "flex items-center justify-center gap-1 h-9 min-w-[56px] md:min-w-[84px] md:h-9 rounded-full border-white/25 bg-white/15 text-white hover:bg-white/25 hover:text-white backdrop-blur-md"
            : "flex items-center justify-center gap-1 h-9 min-w-[56px] md:h-9"
        }
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
      >
        <span className="md:hidden flex items-center gap-1 text-xs font-semibold">
          <span>{currency}</span>
          <ChevronDown size={10} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </span>

        <span className="hidden md:flex items-center gap-1">
          <span className="font-medium">{CURRENCY_LABEL[currency]}</span>
          <ArrowRightLeft size={14} />
          <ChevronDown size={12} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </span>
      </Button>

      {isOpen && (
        <div
          style={{
            backdropFilter: "blur(24px) saturate(180%)",
            WebkitBackdropFilter: "blur(24px) saturate(180%)",
          }}
          className="absolute right-0 top-full mt-2 z-dropdown min-w-[195px] rounded-2xl border border-stone-200/90 bg-white/95 p-1.5 text-stone-800 shadow-xl"
        >
          <button
            type="button"
            className="w-full rounded-sm px-2 py-1.5 text-left text-sm hover:bg-accent"
            onClick={() => handleSelectCurrency('INR')}
          >
            ₹ INR (Indian Rupee)
          </button>
          <button
            type="button"
            className="w-full rounded-sm px-2 py-1.5 text-left text-sm hover:bg-accent"
            onClick={() => handleSelectCurrency('USD')}
          >
            $ USD (US Dollar)
          </button>
          <button
            type="button"
            className="w-full rounded-sm px-2 py-1.5 text-left text-sm hover:bg-accent"
            onClick={() => handleSelectCurrency('AED')}
          >
            AED (UAE Dirham)
          </button>
        </div>
      )}
    </div>
  );
};

// Also export a more detailed card version that can be used elsewhere
export const CurrencyConverterCard: React.FC = () => {
  const { currency, setCurrency, getExchangeRateDisplay } = useCurrency();

  const handleToggleCurrency = () => {
    const order: CurrencyCode[] = ['INR', 'USD', 'AED'];
    const currentIndex = order.indexOf(currency);
    const nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % order.length;
    setCurrency(order[nextIndex]);
  };

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <ArrowRightLeft size={18} className="text-primary" />
          Currency Converter
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <Button
            variant="outline"
            onClick={handleToggleCurrency}
            className="w-full flex justify-between items-center"
          >
            <span>Currently viewing in: <strong>{CURRENCY_LABEL[currency]}</strong></span>
            <ArrowRightLeft className="h-4 w-4" />
          </Button>
          
          <p className="text-xs text-muted-foreground mt-4">
            Exchange rate: {getExchangeRateDisplay()}
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default CurrencyConverter;
