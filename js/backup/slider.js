export function initSlider({
  selector,
  autoplay = true,
  autoplaySpeed = 5000,
  withDots = true,
  withArrows = true,
  withPauseButton = true,
  autoplaySpeed = 5000,
  swipeThreshold = 50,
}) {
  const slider = document.querySelector(selector);

  if (!slider) {
    return;
  }

  const slides = Array.from(slider.children);

  if (!slides.length) {
    return;
  }

  const arrowsStyles =
    "bg-light-accent rounded-full min-w-10 min-h-10 flex items-center justify-center text-white text-lg cursor-pointer hover:bg-dark-accent duration-300";

  const dots = [];
  let activeSlideIndex = 0;
  let autoplayIntervalId = null;
  let isAutoplayActive = false;
  let pauseButton = null;
  let startX = 0;
  let currentX = 0;
  let isDragging = false;

  const updatePauseButton = () => {
    if (!pauseButton) {
      return;
    }

    pauseButton.textContent = isAutoplayActive ? "Pause" : "Play";
    pauseButton.setAttribute(
      "aria-label",
      isAutoplayActive ? "Pause slider autoplay" : "Resume slider autoplay",
    );
  };

  const stopAutoplay = () => {
    clearInterval(autoplayIntervalId);
    autoplayIntervalId = null;
    isAutoplayActive = false;
    updatePauseButton();
  };

  const startAutoplay = () => {
    if (!autoplay || autoplayIntervalId) {
      return;
    }

    autoplayIntervalId = setInterval(() => {
      nextSlide();
    }, autoplaySpeed);

    isAutoplayActive = true;
    updatePauseButton();
  };

  const toggleAutoplay = () => {
    if (isAutoplayActive) {
      stopAutoplay();
    } else {
      startAutoplay();
    }
  };

  const updateDots = () => {
    dots.forEach((dot, index) => {
      const isActive = index === activeSlideIndex;

      dot.classList.toggle("bg-dark-accent", isActive);
      dot.classList.toggle("bg-light-accent", !isActive);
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
    leftArrow.className = `${arrowsStyles} -order-1`;
    leftArrow.setAttribute("aria-label", "Previous slide");
    leftArrow.addEventListener("click", prevSlide);

    const rightArrow = document.createElement("button");
    rightArrow.type = "button";
    rightArrow.textContent = ">";
    rightArrow.className = `${arrowsStyles} order-999`;
    rightArrow.setAttribute("aria-label", "Next slide");
    rightArrow.addEventListener("click", nextSlide);

    slider.appendChild(leftArrow);
    slider.appendChild(rightArrow);
    slider.classList.add("flex", "items-center", "justify-center", "gap-4");
  };

  const createDots = () => {
    const dotsContainer = document.createElement("ul");
    dotsContainer.className =
      "flex gap-3 absolute -bottom-6 left-1/2 -translate-x-1/2";

    slides.forEach((_, index) => {
      const dotWrap = document.createElement("li");
      const dot = document.createElement("button");

      dot.type = "button";
      dot.className =
        "w-3 h-3 rounded-full bg-light-accent cursor-pointer inline-block duration-300";
      dot.setAttribute("aria-label", `Go to slide ${index + 1}`);

      dot.addEventListener("click", () => {
        goToSlide(index);
      });

      dots.push(dot);
      dotWrap.appendChild(dot);
      dotsContainer.appendChild(dotWrap);
    });

    slider.appendChild(dotsContainer);
    slider.classList.add("relative");
  };

  const createPauseButton = () => {
    pauseButton = document.createElement("button");
    pauseButton.type = "button";
    pauseButton.className =
      "absolute top-2 right-2 bg-dark-accent text-white rounded-xl px-4 py-2 cursor-pointer hover:bg-light-accent duration-300";
    pauseButton.addEventListener("click", toggleAutoplay);

    slider.appendChild(pauseButton);
    slider.classList.add("relative");
    updatePauseButton();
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
    if (event.target.closest("button")) {
      return;
    }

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

  const endDrag = () => {
    if (!isDragging) {
      return;
    }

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
        nextSlide();
      }

      if (event.key === "ArrowLeft") {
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

  if (withPauseButton) {
    createPauseButton();
  }

  if (withKeyboard) {
    addKeyboardNavigation();
  }

  addSwipeNavigation();
  changeSlide();
  startAutoplay();
}
