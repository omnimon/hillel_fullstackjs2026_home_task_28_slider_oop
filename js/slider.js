export function initSlider({
  selector,
  autoplay = true,
  autoplaySpeed = 5000,
  withDots = true,
  withArrows = true,
  withKeyboard = true,
  withSwipe = true,
  swipeThreshold = 50,
}) {
  const slider = document.querySelector(selector);

  if (!slider) {
    return;
  }

  if (slider.dataset.sliderInitialized === "true") {
    return;
  }

  slider.dataset.sliderInitialized = "true";

  const slides = Array.from(slider.children);

  if (!slides.length) {
    return;
  }

  const arrowsStyles =
    "bg-light-accent rounded-full min-w-10 min-h-10 flex items-center justify-center text-white text-lg cursor-pointer hover:bg-dark-accent duration-300";

  const dots = [];

  let activeSlideIndex = 0;
  let autoplayIntervalId = null;
  let startX = 0;
  let currentX = 0;
  let isDragging = false;

  const stopAutoplay = () => {
    if (!autoplayIntervalId) {
      return;
    }

    clearInterval(autoplayIntervalId);
    autoplayIntervalId = null;
  };

  const startAutoplay = () => {
    if (!autoplay || autoplayIntervalId) {
      return;
    }

    autoplayIntervalId = setInterval(nextSlide, autoplaySpeed);
  };

  const stopAutoplayOnUserAction = () => {
    stopAutoplay();
  };

  const updateDots = () => {
    dots.forEach((dot, index) => {
      const isActive = index === activeSlideIndex;

      dot.classList.toggle("bg-dark-accent", isActive);
      dot.classList.toggle("bg-white", !isActive);
      dot.classList.toggle("scale-125", isActive);
      dot.setAttribute("aria-current", isActive ? "true" : "false");
    });
  };

  const changeSlide = () => {
    slides.forEach((slide, index) => {
      slide.classList.toggle("hidden", index !== activeSlideIndex);
    });

    updateDots();
  };

  const goToSlide = (index) => {
    activeSlideIndex = (index + slides.length) % slides.length;
    changeSlide();
  };

  function nextSlide() {
    goToSlide(activeSlideIndex + 1);
  }

  function prevSlide() {
    goToSlide(activeSlideIndex - 1);
  }

  const createArrows = () => {
    const leftArrow = document.createElement("button");

    leftArrow.type = "button";
    leftArrow.textContent = "<";
    leftArrow.className = `${arrowsStyles} order-first`;
    leftArrow.setAttribute("aria-label", "Previous slide");

    leftArrow.addEventListener("click", () => {
      stopAutoplayOnUserAction();
      prevSlide();
    });

    const rightArrow = document.createElement("button");

    rightArrow.type = "button";
    rightArrow.textContent = ">";
    rightArrow.className = `${arrowsStyles} order-last`;
    rightArrow.setAttribute("aria-label", "Next slide");

    rightArrow.addEventListener("click", () => {
      stopAutoplayOnUserAction();
      nextSlide();
    });

    slider.appendChild(leftArrow);
    slider.appendChild(rightArrow);
    slider.classList.add("flex", "items-center", "justify-center", "gap-4");
  };

  const createDots = () => {
    const dotsContainer = document.createElement("ul");

    dotsContainer.className =
      "absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 gap-3";

    slides.forEach((slide, index) => {
      slide.classList.add("pb-10");

      const dotWrap = document.createElement("li");
      const dot = document.createElement("button");

      dot.type = "button";
      dot.className =
        "block h-3 w-3 rounded-full bg-white border border-dark-accent cursor-pointer duration-300";
      dot.setAttribute("aria-label", `Go to slide ${index + 1}`);

      dot.addEventListener("click", () => {
        stopAutoplayOnUserAction();
        goToSlide(index);
      });

      dots.push(dot);
      dotWrap.appendChild(dot);
      dotsContainer.appendChild(dotWrap);
    });

    slider.appendChild(dotsContainer);
    slider.classList.add("relative");
  };

  const getClientX = (event) => {
    if (event.changedTouches?.length) {
      return event.changedTouches[0].clientX;
    }

    if (event.touches?.length) {
      return event.touches[0].clientX;
    }

    return event.clientX;
  };

  const startDrag = (event) => {
    if (event.target.closest?.("button")) {
      return;
    }

    stopAutoplayOnUserAction();

    isDragging = true;
    startX = getClientX(event);
    currentX = startX;
    slider.classList.add("cursor-grabbing");
  };

  const moveDrag = (event) => {
    if (!isDragging) {
      return;
    }

    currentX = getClientX(event);
  };

  const endDrag = (event) => {
    if (!isDragging) {
      return;
    }

    currentX = getClientX(event);

    const difference = currentX - startX;

    if (Math.abs(difference) >= swipeThreshold) {
      if (difference < 0) {
        nextSlide();
      } else {
        prevSlide();
      }
    }

    isDragging = false;
    slider.classList.remove("cursor-grabbing");
  };

  const addSwipeNavigation = () => {
    slider.classList.add("cursor-grab", "select-none");
    slider.style.touchAction = "pan-y";

    slider.addEventListener("touchstart", startDrag);
    slider.addEventListener("touchmove", moveDrag);
    slider.addEventListener("touchend", endDrag);

    slider.addEventListener("mousedown", (event) => {
      event.preventDefault();
      startDrag(event);
    });

    document.addEventListener("mousemove", moveDrag);
    document.addEventListener("mouseup", endDrag);
  };

  const addKeyboardNavigation = () => {
    document.addEventListener("keydown", (event) => {
      const ignoredTags = ["INPUT", "TEXTAREA", "SELECT"];

      if (ignoredTags.includes(event.target.tagName)) {
        return;
      }

      if (event.key === "ArrowRight") {
        stopAutoplayOnUserAction();
        nextSlide();
      }

      if (event.key === "ArrowLeft") {
        stopAutoplayOnUserAction();
        prevSlide();
      }
    });
  };

  if (withArrows) {
    createArrows();
  }

  if (withDots) {
    createDots();
  }

  if (withKeyboard) {
    addKeyboardNavigation();
  }

  if (withSwipe) {
    addSwipeNavigation();
  }

  changeSlide();
  startAutoplay();
}
