"use client";

import { useEffect, useRef } from "react";
import { useCart } from "@/context/CartContext";

/**
 * Empties the cart once, on the success page after a completed checkout.
 * A ref guards against React 19's dev-mode double-invoke of effects.
 */
export function ClearCartOnMount() {
  const { clear } = useCart();
  const cleared = useRef(false);

  useEffect(() => {
    if (cleared.current) return;
    cleared.current = true;
    clear();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
