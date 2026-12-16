export interface CartAddedAnimationEvent {
  id: string;
  title: string;
  image?: string;
  price: number;
  quantity: number;
  variantLabel?: string;
  originX: number;
  originY: number;
}

type CartAddedListener = (event: CartAddedAnimationEvent) => void;
type CartPulseListener = () => void;

const addListeners = new Set<CartAddedListener>();
const pulseListeners = new Set<CartPulseListener>();

let lastPointer: { x: number; y: number; timestamp: number } | null = null;
let pointerTrackingInitialized = false;

const ensurePointerTracking = () => {
  if (pointerTrackingInitialized || typeof window === "undefined") return;
  pointerTrackingInitialized = true;

  const handlePointerDown = (e: PointerEvent) => {
    lastPointer = {
      x: e.clientX,
      y: e.clientY,
      timestamp: Date.now(),
    };
  };

  window.addEventListener("pointerdown", handlePointerDown, { passive: true, capture: true });
};

export const emitCartAddedAnimation = (payload: {
  title: string;
  image?: string;
  price: number;
  quantity?: number;
  variantLabel?: string;
  originX?: number;
  originY?: number;
}) => {
  if (typeof window === "undefined") return;
  ensurePointerTracking();

  const recentPointer =
    lastPointer && Date.now() - lastPointer.timestamp < 3500 ? lastPointer : null;

  const originX =
    typeof payload.originX === "number"
      ? payload.originX
      : recentPointer?.x ?? Math.round(window.innerWidth / 2);
  const originY =
    typeof payload.originY === "number"
      ? payload.originY
      : recentPointer?.y ?? Math.round(window.innerHeight * 0.55);

  const event: CartAddedAnimationEvent = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title: payload.title || "Item",
    image: payload.image,
    price: Number(payload.price || 0),
    quantity: Math.max(1, Number(payload.quantity || 1)),
    variantLabel: payload.variantLabel,
    originX,
    originY,
  };

  addListeners.forEach((listener) => {
    try {
      listener(event);
    } catch (err) {
      console.warn("Cart animation listener error:", err);
    }
  });
};

export const subscribeCartAddedAnimation = (listener: CartAddedListener) => {
  ensurePointerTracking();
  addListeners.add(listener);
  return () => {
    addListeners.delete(listener);
  };
};

export const triggerCartIconPulse = () => {
  pulseListeners.forEach((listener) => {
    try {
      listener();
    } catch (err) {
      console.warn("Cart pulse listener error:", err);
    }
  });
};

export const subscribeCartIconPulse = (listener: CartPulseListener) => {
  pulseListeners.add(listener);
  return () => {
    pulseListeners.delete(listener);
  };
};
