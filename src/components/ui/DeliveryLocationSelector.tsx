import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Search, X, Check, Edit2, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SERVICEABLE_PINCODES, ServiceablePinCode } from './PinCodeInput';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface DeliveryLocationSelectorProps {
  variant?: 'desktop' | 'mobile' | 'navbar';
  className?: string;
}

const POPULAR_AREAS = [
  { name: 'Mehdipatnam', pincode: '500028' },
  { name: 'Banjara Hills', pincode: '500034' },
  { name: 'Jubilee Hills', pincode: '500033' },
  { name: 'Gachibowli', pincode: '500046' },
  { name: 'Secunderabad HO', pincode: '500003' },
  { name: 'Begumpet', pincode: '500016' },
  { name: 'Madhapur', pincode: '500081' },
  { name: 'Sainikpuri', pincode: '500094' },
];

export const DeliveryLocationSelector: React.FC<DeliveryLocationSelectorProps> = ({
  variant = 'navbar',
  className,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [pincode, setPincode] = useState('');
  const [selectedLocation, setSelectedLocation] = useState<ServiceablePinCode | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768);
  const [isSearching, setIsSearching] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  // Sync window size
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Close dropdown on click outside (for desktop popover)
  useEffect(() => {
    if (!isOpen || isMobile) return;

    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isOpen, isMobile]);

  // Load saved location & restored session pincode
  useEffect(() => {
    const loadSaved = () => {
      const saved = localStorage.getItem('sbf_delivery_location');
      if (saved) {
        try {
          const parsed = JSON.parse(saved) as ServiceablePinCode;
          setSelectedLocation(parsed);
          
          // Pre-fill with session pincode if present, else use saved pincode
          const sessionPincode = sessionStorage.getItem('sbf_entered_pincode');
          setPincode(sessionPincode !== null ? sessionPincode : parsed.code);
        } catch (e) {
          console.error('Error parsing saved delivery location:', e);
        }
      } else {
        const sessionPincode = sessionStorage.getItem('sbf_entered_pincode');
        if (sessionPincode) setPincode(sessionPincode);
      }
    };

    loadSaved();

    const handleLocationUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<ServiceablePinCode>;
      if (customEvent.detail) {
        setSelectedLocation(customEvent.detail);
        setPincode(customEvent.detail.code);
      }
    };

    window.addEventListener('sbf-location-updated', handleLocationUpdate);
    return () => {
      window.removeEventListener('sbf-location-updated', handleLocationUpdate);
    };
  }, []);

  const handlePincodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleanVal = e.target.value.replace(/\D/g, '').slice(0, 6);
    setPincode(cleanVal);
    sessionStorage.setItem('sbf_entered_pincode', cleanVal);
  };

  const handlePincodeSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsSearching(true);

    setTimeout(() => {
      const cleanPincode = (pincode || '').replace(/\D/g, '').slice(0, 6);
      const match = SERVICEABLE_PINCODES.find((item) => item.code === cleanPincode);

      setIsSearching(false);
      if (match) {
        saveLocation(match);
        toast.success(`Delivery location set to ${match.area}, ${match.city}`);
        setIsOpen(false);
      } else {
        toast.error('Sorry, we do not deliver to this pincode. We currently deliver across Hyderabad & Secunderabad.');
      }
    }, 400);
  };

  const selectArea = (code: string) => {
    const match = SERVICEABLE_PINCODES.find((item) => item.code === code);
    if (match) {
      saveLocation(match);
      toast.success(`Delivery location set to ${match.area}, ${match.city}`);
      setIsOpen(false);
    }
  };

  const saveLocation = (location: ServiceablePinCode) => {
    setSelectedLocation(location);
    setPincode(location.code);
    sessionStorage.setItem('sbf_entered_pincode', location.code);
    localStorage.setItem('sbf_delivery_location', JSON.stringify(location));
    window.dispatchEvent(new CustomEvent('sbf-location-updated', { detail: location }));
  };

  const filteredPincodes = searchQuery
    ? SERVICEABLE_PINCODES.filter(
        (item) =>
          item.code.includes(searchQuery) ||
          item.area.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.city.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 5)
    : [];

  const displayText = selectedLocation 
    ? `${selectedLocation.area.split('/')[0].split(',')[0].trim()} (${selectedLocation.code})`
    : 'Select Pincode';

  // Shared inner content for popover / bottom sheet
  const renderInnerContent = () => (
    <div className="space-y-4">
      {/* Title section in popup */}
      <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h3 className="text-sm font-bold text-slate-805 dark:text-slate-200 flex items-center gap-1.5">
            <MapPin size={16} className="text-primary" />
            Select Delivery Location
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">Hyderabad & Secunderabad Twin Cities</p>
        </div>
        {isMobile && (
          <button
            type="button"
            aria-label="Close delivery location selector"
            onClick={() => setIsOpen(false)} 
            className="flex h-9 w-9 items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-600 hover:text-slate-900"
          >
            <X size={16} aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Delivery Perks Strip */}
      <div className="rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/30 p-2.5 border border-emerald-200/50 dark:border-emerald-800/40 text-[11px] text-emerald-900 dark:text-emerald-300 space-y-1">
        <p className="font-semibold flex items-center gap-1.5">
          <span>✨</span> Free Delivery on 1st Order for All Users
        </p>
        <p className="text-[10px] text-emerald-700 dark:text-emerald-400">
          Also free on orders ₹999+. Standard, Fixed Slot & Midnight Surprise delivery slots available at checkout.
        </p>
      </div>

      {/* Pincode input form */}
      <form onSubmit={handlePincodeSubmit} className="relative">
        <Input
          type="text"
          placeholder="Enter 6-digit Pincode"
          value={pincode}
          onChange={handlePincodeChange}
          className="pr-20 rounded-xl h-11 border-slate-200 dark:border-slate-800 focus-visible:ring-1 focus-visible:ring-primary text-sm bg-white dark:bg-slate-900"
        />
        <Button 
          type="submit" 
          size="sm"
          disabled={pincode.length < 6 || isSearching}
          className="absolute right-1 top-1 h-9 rounded-lg bg-primary hover:bg-primary/95 text-white text-xs px-3 flex items-center gap-1"
        >
          {isSearching ? <Loader2 size={12} className="animate-spin" /> : 'Apply'}
        </Button>
      </form>

      {/* Search Area */}
      <div className="space-y-1.5">
        <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Search Twin Cities Areas</span>
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            type="text"
            placeholder="Search area (e.g. Banjara Hills, Begumpet)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 rounded-xl h-9 border-slate-200 dark:border-slate-800 text-xs bg-white dark:bg-slate-900 focus-visible:ring-1 focus-visible:ring-primary"
          />
        </div>
        {searchQuery && (
          <div className="border border-slate-100 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm bg-white dark:bg-slate-900 divide-y divide-slate-50 dark:divide-slate-850 max-h-36 overflow-y-auto mt-1 no-scrollbar animate-fade-in">
            {filteredPincodes.length > 0 ? (
              filteredPincodes.map((item) => {
                const isSelected = selectedLocation?.code === item.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => selectArea(item.code)}
                    className={cn(
                      "w-full text-left px-3.5 py-2 text-xs flex items-center justify-between transition-colors",
                      isSelected ? "bg-primary/5 text-primary" : "text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-850"
                    )}
                  >
                    <div className="min-w-0 pr-2">
                      <div className="flex items-center gap-1.5">
                        <p className="font-bold text-slate-800 dark:text-slate-200">{item.code}</p>
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">{item.city}</span>
                      </div>
                      <p className="text-slate-400 dark:text-slate-500 truncate text-[10px]">{item.area}</p>
                    </div>
                    <Check size={12} className={cn("text-primary shrink-0", isSelected ? "opacity-100" : "opacity-0")} />
                  </button>
                );
              })
            ) : (
              <div className="px-3.5 py-3 text-xs text-slate-400 text-center">No areas matched. Try another keyword.</div>
            )}
          </div>
        )}
      </div>

      {/* Popular Areas */}
      <div className="space-y-2">
        <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Popular Areas (Hyd & Secunderabad)</span>
        <div className="grid grid-cols-2 gap-2">
          {POPULAR_AREAS.map((area) => {
            const isSelected = selectedLocation?.code === area.pincode;
            return (
              <button
                key={area.pincode}
                type="button"
                onClick={() => selectArea(area.pincode)}
                className={cn(
                  "px-2.5 py-2 text-[11px] font-medium border rounded-xl transition-all duration-200 text-left flex items-center justify-between",
                  isSelected
                    ? "border-primary bg-primary/5 text-primary font-semibold"
                    : "border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 text-slate-650 dark:text-slate-350 hover:bg-white dark:hover:bg-slate-900 hover:border-slate-300"
                )}
              >
                <span className="truncate pr-1">{area.name}</span>
                <span className="text-[9px] text-slate-400 dark:text-slate-500 shrink-0">{area.pincode}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div ref={containerRef} className={cn("relative inline-block", className)}>
      {/* Trigger Button */}
      {variant === 'mobile' ? (
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          aria-label={`Select delivery pincode, current: ${displayText}`}
          className="w-full flex items-center justify-between bg-sky-50/70 dark:bg-sky-950/20 border border-sky-100/50 dark:border-sky-900/40 rounded-xl px-4 py-2.5 cursor-pointer hover:bg-sky-100/40 transition-colors select-none text-left"
        >
          <div className="flex items-center gap-2">
            <span className="text-lg" aria-hidden="true">🇮🇳</span>
            <span className="text-xs font-semibold text-sky-900 dark:text-sky-300 tracking-wide uppercase">
              {selectedLocation ? 'Deliver to:' : 'Deliver To ?'}
            </span>
            <span className="text-xs font-medium text-sky-900 dark:text-sky-200 truncate max-w-[180px]">
              {selectedLocation ? displayText : 'Select Pincode'}
            </span>
          </div>
          <Edit2 size={13} className="text-sky-600" aria-hidden="true" />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          aria-label={`Select delivery pincode, current: ${displayText}`}
          className="flex items-center gap-2 px-3 py-1.5 bg-white/15 hover:bg-white/25 border border-white/25 rounded-full cursor-pointer backdrop-blur-md transition-colors duration-200 group whitespace-nowrap select-none"
        >
          <span className="text-sm group-hover:scale-110 transition-transform hidden sm:inline" aria-hidden="true">🇮🇳</span>
          <MapPin size={14} className="text-pink-200 group-hover:scale-110 transition-transform sm:hidden" aria-hidden="true" />
          <div className="flex flex-col text-left leading-tight">
            <span className="text-[8px] sm:text-[9px] font-semibold text-pink-100/90 uppercase tracking-wider hidden sm:block">Deliver To</span>
            <span className="text-[11px] sm:text-[12px] font-semibold text-white max-w-[80px] sm:max-w-[125px] truncate">
              {selectedLocation ? displayText : 'Select Pincode'}
            </span>
          </div>
          <Edit2 size={10} className="text-white/80 group-hover:text-white transition-colors ml-0.5 hidden sm:block" aria-hidden="true" />
        </button>
      )}

      {/* Popover/Drawer */}
      <AnimatePresence>
        {isOpen && (
          isMobile ? (
            <>
              {/* Bottom Sheet Drawer for Mobile */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.4 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsOpen(false)}
                className="fixed inset-0 bg-slate-950 z-[9999]"
              />
              <motion.div
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 230 }}
                className="fixed inset-x-0 bottom-0 max-h-[85vh] bg-white dark:bg-slate-950 rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.12)] z-[10000] pb-8 pt-4 px-5 flex flex-col overflow-y-auto no-scrollbar"
              >
                <div className="w-12 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full mx-auto mb-4 shrink-0" />
                {renderInnerContent()}
              </motion.div>
            </>
          ) : (
            /* Absolute Dropdown for Desktop/Tablet */
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.15, ease: "easeOut" }}
              className="absolute left-0 top-full mt-2 w-80 bg-white dark:bg-slate-950 border border-slate-150/70 dark:border-slate-850 rounded-2xl shadow-xl z-dropdown p-4 space-y-4 animate-fade-in"
              style={{ originX: 0, originY: 0 }}
            >
              {renderInnerContent()}
            </motion.div>
          )
        )}
      </AnimatePresence>
    </div>
  );
};
