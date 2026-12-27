import React, { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Gift,
  Loader2,
  Sparkles,
  Tag,
  Ticket,
  X,
} from 'lucide-react';
import {
  getActivePromoCodes,
  validatePromoCode,
  type PromoCodeValidationResult,
  type PublicActivePromoCode,
} from '@/services/promoCodeService';
import { useToast } from '@/hooks/use-toast';
import { useCurrency } from '@/contexts/CurrencyContext';
import { cn } from '@/lib/utils';

interface PromoCodeInputProps {
  orderAmount: number;
  orderItems?: any[];
  userId?: string;
  onPromoCodeApplied: (validationResult: PromoCodeValidationResult) => void;
  onPromoCodeRemoved: () => void;
  appliedPromoCode?: {
    code: string;
    discount: number;
    finalAmount: number;
  } | null;
  disabled?: boolean;
}

const estimatePromoSavings = (promo: PublicActivePromoCode, orderAmount: number): number => {
  if (!orderAmount || orderAmount <= 0) return 0;
  let raw =
    promo.discountType === 'percentage'
      ? (orderAmount * promo.discountValue) / 100
      : promo.discountValue;
  if (promo.maximumDiscountAmount && promo.maximumDiscountAmount > 0) {
    raw = Math.min(raw, promo.maximumDiscountAmount);
  }
  return Math.max(0, Math.round(Math.min(raw, orderAmount)));
};

const formatOfferHeadline = (promo: PublicActivePromoCode, formatMoney: (v: number) => string): string => {
  if (promo.discountType === 'percentage') {
    const pct = `${promo.discountValue}% OFF`;
    if (promo.maximumDiscountAmount && promo.maximumDiscountAmount > 0) {
      return `${pct} (up to ${formatMoney(promo.maximumDiscountAmount)})`;
    }
    return `FLAT ${pct}`;
  }
  return `FLAT ${formatMoney(promo.discountValue)} OFF`;
};

const PromoCodeInput: React.FC<PromoCodeInputProps> = ({
  orderAmount,
  orderItems = [],
  userId,
  onPromoCodeApplied,
  onPromoCodeRemoved,
  appliedPromoCode,
  disabled = false,
}) => {
  const [promoCode, setPromoCode] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const [applyingCode, setApplyingCode] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [availablePromos, setAvailablePromos] = useState<PublicActivePromoCode[]>([]);
  const [showAllPromos, setShowAllPromos] = useState(false);
  const [validationMessage, setValidationMessage] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const { toast } = useToast();
  const { formatPrice, convertPrice } = useCurrency();

  const formatMoney = (inr: number) => formatPrice(convertPrice(inr));

  useEffect(() => {
    let active = true;
    getActivePromoCodes().then((list) => {
      if (active) setAvailablePromos(list);
    });
    return () => {
      active = false;
    };
  }, []);

  const applySpecificCode = async (rawCode: string) => {
    const cleanCode = rawCode.trim().toUpperCase();
    if (!cleanCode) {
      setValidationMessage({
        type: 'error',
        message: 'Please enter a promo code',
      });
      return;
    }

    setPromoCode(cleanCode);
    setIsValidating(true);
    setApplyingCode(cleanCode);
    setValidationMessage(null);

    try {
      const result = await validatePromoCode({
        code: cleanCode,
        orderAmount,
        items: orderItems,
        userId,
      });

      if (result.success && result.data) {
        setValidationMessage({
          type: 'success',
          message: `Promo code applied! You saved ${formatMoney(result.data.discount.amount)}`,
        });

        onPromoCodeApplied(result);

        toast({
          title: '🎉 Promo code applied!',
          description: `You saved ${formatMoney(result.data.discount.amount)} with code ${cleanCode}`,
        });
      } else {
        setValidationMessage({
          type: 'error',
          message: result.message || 'This promo code could not be applied to your order.',
        });
      }
    } catch (error) {
      console.error('Error validating promo code:', error);
      setValidationMessage({
        type: 'error',
        message: 'Failed to validate promo code. Please try again.',
      });
    } finally {
      setIsValidating(false);
      setApplyingCode(null);
    }
  };

  const handleApplyPromoCode = () => {
    void applySpecificCode(promoCode);
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      toast({
        title: 'Code copied',
        description: `${code} copied to clipboard`,
      });
      setTimeout(() => setCopiedCode((prev) => (prev === code ? null : prev)), 2000);
    } catch {
      setPromoCode(code);
    }
  };

  const handleRemovePromoCode = () => {
    setPromoCode('');
    setValidationMessage(null);
    onPromoCodeRemoved();

    toast({
      title: 'Promo code removed',
      description: 'Your order total has been updated',
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !isValidating && !appliedPromoCode) {
      e.preventDefault();
      handleApplyPromoCode();
    }
  };

  const visiblePromos = useMemo(() => {
    if (availablePromos.length === 0) return [];
    return showAllPromos ? availablePromos : availablePromos.slice(0, 1);
  }, [availablePromos, showAllPromos]);

  const appliedPromoMeta = useMemo(() => {
    if (!appliedPromoCode) return null;
    return availablePromos.find(
      (p) => p.code.toUpperCase() === appliedPromoCode.code.toUpperCase()
    );
  }, [appliedPromoCode, availablePromos]);

  if (appliedPromoCode) {
    const isNewYearApplied = Boolean(
      appliedPromoMeta?.isNewYear || /new[\s_-]*year|ny\s*202\d|nye|2027|2026/i.test(appliedPromoCode.code)
    );
    return (
      <div className="space-y-2.5">
        <div
          className={cn(
            'relative overflow-hidden rounded-2xl border p-3.5 shadow-xs transition-transform duration-200',
            isNewYearApplied
              ? 'bg-gradient-to-r from-[#064E3B] via-[#065F46] to-[#047857] border-emerald-400/40 text-white'
              : 'bg-emerald-50/90 border-emerald-200 text-emerald-950'
          )}
        >
          <div className="flex items-start justify-between gap-2.5">
            <div className="flex items-start gap-2.5 min-w-0">
              <div
                className={cn(
                  'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl',
                  isNewYearApplied ? 'bg-white/15 text-amber-200' : 'bg-emerald-100 text-emerald-700'
                )}
              >
                {isNewYearApplied ? <Sparkles className="h-4 w-4" /> : <Check className="h-4 w-4" />}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={cn(
                      'inline-flex items-center rounded-md px-2 py-0.5 font-mono text-xs font-bold tracking-wider',
                      isNewYearApplied
                        ? 'bg-white/15 text-amber-100 border border-amber-200/30'
                        : 'bg-white text-emerald-800 border border-emerald-200'
                    )}
                  >
                    {appliedPromoCode.code}
                  </span>
                  <span
                    className={cn(
                      'text-[11px] font-semibold uppercase tracking-wide',
                      isNewYearApplied ? 'text-amber-200' : 'text-emerald-700'
                    )}
                  >
                    {isNewYearApplied ? 'New Year Offer Applied' : 'Applied'}
                  </span>
                </div>
                <p
                  className={cn(
                    'mt-1 text-xs sm:text-sm font-bold',
                    isNewYearApplied ? 'text-white' : 'text-emerald-800'
                  )}
                >
                  You saved {formatMoney(appliedPromoCode.discount)} on this order
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleRemovePromoCode}
              disabled={disabled}
              aria-label={`Remove promo code ${appliedPromoCode.code}`}
              className={cn(
                'h-8 w-8 shrink-0 rounded-full p-0',
                isNewYearApplied
                  ? 'text-white/80 hover:bg-white/15 hover:text-white'
                  : 'text-emerald-700 hover:bg-emerald-100 hover:text-emerald-900'
              )}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Live Active Promo Spotlight (New Year & Featured Offers from Admin) */}
      {visiblePromos.length > 0 && (
        <div className="space-y-2.5">
          {visiblePromos.map((promo) => {
            const minOrder = Number(promo.minimumOrderAmount || 0);
            const isEligible = orderAmount >= minOrder;
            const amountNeeded = Math.max(0, Math.ceil(minOrder - orderAmount));
            const estimatedSaving = estimatePromoSavings(promo, orderAmount);
            const progressPct = minOrder > 0 ? Math.min(100, Math.round((orderAmount / minOrder) * 100)) : 100;
            const isThisApplying = isValidating && applyingCode === promo.code;

            if (promo.isNewYear) {
              return (
                <div
                  key={promo.id}
                  className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#2E1038] via-[#6B143E] to-[#9D174D] p-4 text-white shadow-[0_8px_24px_rgba(157,23,77,0.22)] border border-amber-300/30"
                >
                  {/* Subtle festive ambient glow */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-amber-300/20 blur-2xl"
                  />

                  <div className="relative z-10 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-300/20 border border-amber-200/40 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-amber-100">
                          <Sparkles className="h-3 w-3 text-amber-200" aria-hidden="true" />
                          {promo.badge || 'New Year Special'}
                        </span>
                        <p className="text-sm sm:text-base font-extrabold tracking-tight text-white leading-snug">
                          {formatOfferHeadline(promo, formatMoney)}
                        </p>
                      </div>
                      {isEligible && estimatedSaving > 0 && (
                        <span className="shrink-0 rounded-xl bg-white/15 border border-white/25 px-2.5 py-1 text-right">
                          <span className="block text-[9px] font-semibold uppercase tracking-wider text-amber-100">
                            Est. Savings
                          </span>
                          <span className="block text-xs font-extrabold text-white">
                            {formatMoney(estimatedSaving)}
                          </span>
                        </span>
                      )}
                    </div>

                    {promo.description && (
                      <p className="text-xs text-rose-100/95 leading-relaxed">
                        {promo.description}
                      </p>
                    )}

                    {/* Dashed Coupon Pill + One-Click Apply CTA */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                      <div className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-amber-200/60 bg-black/20 px-3 py-1.5">
                        <Ticket className="h-3.5 w-3.5 text-amber-200 shrink-0" aria-hidden="true" />
                        <span className="font-mono text-xs font-extrabold tracking-[0.14em] text-amber-100">
                          {promo.code}
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleCopyCode(promo.code)}
                          aria-label={`Copy promo code ${promo.code}`}
                          className="ml-1 inline-flex h-6 w-6 items-center justify-center rounded-md text-amber-100/80 hover:bg-white/15 hover:text-white transition-colors"
                        >
                          {copiedCode === promo.code ? (
                            <Check className="h-3.5 w-3.5 text-emerald-300" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>

                      <Button
                        type="button"
                        size="sm"
                        disabled={disabled || isValidating || !isEligible}
                        onClick={() => void applySpecificCode(promo.code)}
                        className="h-9 rounded-xl bg-white px-4 text-xs font-extrabold text-[#9D174D] hover:bg-amber-50 shadow-md transition-transform duration-200 hover:-translate-y-0.5 disabled:opacity-60"
                      >
                        {isThisApplying ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                            Applying...
                          </>
                        ) : isEligible ? (
                          'Apply Offer'
                        ) : (
                          `Min ${formatMoney(minOrder)}`
                        )}
                      </Button>
                    </div>

                    {/* Minimum Order Unlock Progress Bar (only when needed) */}
                    {minOrder > 0 && !isEligible && (
                      <div className="space-y-1 pt-0.5">
                        <div className="flex items-center justify-between text-[11px] font-medium text-amber-100">
                          <span>Add {formatMoney(amountNeeded)} more to unlock</span>
                          <span>{progressPct}%</span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-amber-300 to-amber-100 transition-all duration-300"
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            }

            // Boutique card for standard active promo codes
            return (
              <div
                key={promo.id}
                className="rounded-2xl border border-rose-200/80 bg-gradient-to-br from-[#FFFDF9] via-rose-50/50 to-white p-3.5 shadow-2xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-1">
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#9D174D]">
                      <Gift className="h-3 w-3" aria-hidden="true" />
                      {promo.badge || 'Active Offer'}
                    </span>
                    <p className="text-xs sm:text-sm font-extrabold text-slate-900">
                      {formatOfferHeadline(promo, formatMoney)}
                    </p>
                    {promo.description && (
                      <p className="text-[11px] text-slate-600 leading-relaxed line-clamp-2">
                        {promo.description}
                      </p>
                    )}
                  </div>
                  {isEligible && estimatedSaving > 0 && (
                    <span className="shrink-0 rounded-lg bg-emerald-50 border border-emerald-200 px-2 py-1 text-[11px] font-bold text-emerald-800">
                      Save {formatMoney(estimatedSaving)}
                    </span>
                  )}
                </div>

                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-rose-300 bg-white px-2.5 py-1">
                    <span className="font-mono text-xs font-bold tracking-wider text-[#9D174D]">
                      {promo.code}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCopyCode(promo.code)}
                      aria-label={`Copy promo code ${promo.code}`}
                      className="inline-flex h-5 w-5 items-center justify-center rounded text-slate-500 hover:bg-rose-50 hover:text-[#9D174D]"
                    >
                      {copiedCode === promo.code ? (
                        <Check className="h-3 w-3 text-emerald-600" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                    </button>
                  </div>

                  <Button
                    type="button"
                    size="sm"
                    disabled={disabled || isValidating || !isEligible}
                    onClick={() => void applySpecificCode(promo.code)}
                    className="h-8 rounded-xl bg-[#9D174D] px-3.5 text-xs font-bold text-white hover:bg-[#831843] disabled:opacity-60"
                  >
                    {isThisApplying ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />
                        Applying...
                      </>
                    ) : isEligible ? (
                      'Apply'
                    ) : (
                      `Add ${formatMoney(amountNeeded)} more`
                    )}
                  </Button>
                </div>
              </div>
            );
          })}

          {availablePromos.length > 1 && (
            <button
              type="button"
              onClick={() => setShowAllPromos((prev) => !prev)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#9D174D] hover:underline"
            >
              {showAllPromos ? (
                <>
                  Hide extra offers <ChevronUp className="h-3.5 w-3.5" />
                </>
              ) : (
                <>
                  View {availablePromos.length - 1} more available{' '}
                  {availablePromos.length - 1 === 1 ? 'offer' : 'offers'}{' '}
                  <ChevronDown className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          )}
        </div>
      )}

      {/* Manual Promo Code Input */}
      <div className="space-y-2">
        {availablePromos.length === 0 && (
          <div className="flex items-center space-x-2">
            <Tag className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-slate-800">Have a promo code?</h3>
          </div>
        )}

        <div className="flex gap-2">
          <Input
            type="text"
            placeholder="Enter promo code"
            aria-label="Promo code"
            value={promoCode}
            onChange={(e) => {
              setPromoCode(e.target.value.toUpperCase());
              setValidationMessage(null);
            }}
            onKeyDown={handleKeyDown}
            disabled={disabled || isValidating}
            className="flex-1 h-10 rounded-xl border-stone-200 bg-white font-mono text-xs sm:text-sm uppercase tracking-wider"
          />
          <Button
            type="button"
            onClick={handleApplyPromoCode}
            disabled={disabled || isValidating || !promoCode.trim()}
            className="h-10 rounded-xl bg-slate-900 px-5 text-xs sm:text-sm font-bold text-white hover:bg-slate-800"
          >
            {isValidating && !applyingCode ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-1.5" />
                Applying...
              </>
            ) : (
              'Apply'
            )}
          </Button>
        </div>

        {validationMessage && (
          <Alert variant={validationMessage.type === 'error' ? 'destructive' : 'default'}>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{validationMessage.message}</AlertDescription>
          </Alert>
        )}
      </div>
    </div>
  );
};

export default PromoCodeInput;
