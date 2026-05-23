import toastLib from "./toast.js";
import { initSliderOOP } from "./slider_oop.js";

const toasts = toastLib("top-left");

toasts.renderToast("Hello, World!", "success");
toasts.renderToast("Hello, World 2!", "warning");

const slider = initSliderOOP({
  selector: "#slider",
  autoplay: true,
  autoplaySpeed: 5000,
  withDots: true,
  withArrows: true,
  withKeyboard: true,
  withSwipe: true,
});

export const getSum = (a, b) => a + b;
