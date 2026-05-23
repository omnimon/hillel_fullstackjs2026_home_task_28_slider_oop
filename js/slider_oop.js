export class Slider {
  constructor({
    selector,
    autoplay = true,
    autoplaySpeed = 5000,
    withDots = true,
    withArrows = true,
    withKeyboard = true,
    pauseOnHover = true,
    stopAutoplayOnUserAction = true,
  }) {
    this.selector = selector;
    this.autoplay = autoplay;
    this.autoplaySpeed = autoplaySpeed;
    this.withDots = withDots;
    this.withArrows = withArrows;
    this.withKeyboard = withKeyboard;
    this.pauseOnHover = pauseOnHover;
    this.stopAutoplayOnUserAction = stopAutoplayOnUserAction;

    this.slider = document.querySelector(this.selector);
    this.slides = [];
    this.dots = [];

    this.activeSlideIndex = 0;
    this.autoplayIntervalId = null;
    this.isAutoplayStoppedByUser = false;

    this.arrowsStyles =
      "bg-light-accent rounded-full min-w-10 min-h-10 flex items-center justify-center text-white text-lg cursor-pointer hover:bg-dark-accent duration-300";

    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleMouseEnter = this.handleMouseEnter.bind(this);
    this.handleMouseLeave = this.handleMouseLeave.bind(this);
  }

  init() {
    if (!this.slider) {
      return this;
    }

    if (this.slider.dataset.sliderOopInitialized === "true") {
      return this;
    }

    this.slider.dataset.sliderOopInitialized = "true";
    this.slides = Array.from(this.slider.children);

    if (!this.slides.length) {
      return this;
    }

    if (this.withArrows) {
      this.createArrows();
    }

    if (this.withDots) {
      this.createDots();
    }

    if (this.withKeyboard) {
      this.addKeyboardNavigation();
    }

    if (this.pauseOnHover) {
      this.addHoverPause();
    }

    this.changeSlide();
    this.startAutoplay();

    return this;
  }

  startAutoplay() {
    if (
      !this.autoplay ||
      this.autoplayIntervalId ||
      this.isAutoplayStoppedByUser
    ) {
      return;
    }

    this.autoplayIntervalId = setInterval(() => {
      this.nextSlide();
    }, this.autoplaySpeed);
  }

  stopAutoplay({ userAction = false } = {}) {
    if (userAction) {
      this.isAutoplayStoppedByUser = true;
    }

    if (!this.autoplayIntervalId) {
      return;
    }

    clearInterval(this.autoplayIntervalId);
    this.autoplayIntervalId = null;
  }

  handleUserAction() {
    if (this.stopAutoplayOnUserAction) {
      this.stopAutoplay({ userAction: true });
    }
  }

  changeSlide() {
    this.slides.forEach((slide, index) => {
      slide.classList.toggle("hidden", index !== this.activeSlideIndex);
    });

    this.updateDots();
  }

  goToSlide(index, { userAction = false } = {}) {
    if (userAction) {
      this.handleUserAction();
    }

    this.activeSlideIndex = (index + this.slides.length) % this.slides.length;

    this.changeSlide();
  }

  nextSlide(options = {}) {
    this.goToSlide(this.activeSlideIndex + 1, options);
  }

  prevSlide(options = {}) {
    this.goToSlide(this.activeSlideIndex - 1, options);
  }

  createArrows() {
    const leftArrow = document.createElement("button");

    leftArrow.type = "button";
    leftArrow.textContent = "<";
    leftArrow.className = `${this.arrowsStyles} order-first`;
    leftArrow.setAttribute("aria-label", "Previous slide");

    leftArrow.addEventListener("click", () => {
      this.prevSlide({ userAction: true });
    });

    const rightArrow = document.createElement("button");

    rightArrow.type = "button";
    rightArrow.textContent = ">";
    rightArrow.className = `${this.arrowsStyles} order-last`;
    rightArrow.setAttribute("aria-label", "Next slide");

    rightArrow.addEventListener("click", () => {
      this.nextSlide({ userAction: true });
    });

    this.slider.appendChild(leftArrow);
    this.slider.appendChild(rightArrow);
    this.slider.classList.add(
      "flex",
      "items-center",
      "justify-center",
      "gap-4",
    );
  }

  createDots() {
    const dotsContainer = document.createElement("ul");

    dotsContainer.className =
      "absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 gap-3";

    this.slides.forEach((slide, index) => {
      slide.classList.add("pb-10");

      const dotWrap = document.createElement("li");
      const dot = document.createElement("button");

      dot.type = "button";
      dot.className =
        "block h-3 w-3 rounded-full bg-white border border-dark-accent cursor-pointer duration-300";
      dot.setAttribute("aria-label", `Go to slide ${index + 1}`);

      dot.addEventListener("click", () => {
        this.goToSlide(index, { userAction: true });
      });

      this.dots.push(dot);
      dotWrap.appendChild(dot);
      dotsContainer.appendChild(dotWrap);
    });

    this.slider.appendChild(dotsContainer);
    this.slider.classList.add("relative");
  }

  updateDots() {
    this.dots.forEach((dot, index) => {
      const isActive = index === this.activeSlideIndex;

      dot.classList.toggle("bg-dark-accent", isActive);
      dot.classList.toggle("bg-white", !isActive);
      dot.classList.toggle("scale-125", isActive);
      dot.setAttribute("aria-current", isActive ? "true" : "false");
    });
  }

  addKeyboardNavigation() {
    document.addEventListener("keydown", this.handleKeyDown);
  }

  handleKeyDown(event) {
    const ignoredTags = ["INPUT", "TEXTAREA", "SELECT"];

    if (ignoredTags.includes(event.target.tagName)) {
      return;
    }

    if (event.key === "ArrowRight") {
      this.nextSlide({ userAction: true });
    }

    if (event.key === "ArrowLeft") {
      this.prevSlide({ userAction: true });
    }
  }

  addHoverPause() {
    this.slider.addEventListener("mouseenter", this.handleMouseEnter);
    this.slider.addEventListener("mouseleave", this.handleMouseLeave);
  }

  handleMouseEnter() {
    this.stopAutoplay();
  }

  handleMouseLeave() {
    this.startAutoplay();
  }
}

export class SwipeSlider extends Slider {
  constructor(config) {
    super(config);

    this.withSwipe = config.withSwipe ?? true;
    this.swipeThreshold = config.swipeThreshold ?? 50;

    this.startX = 0;
    this.currentX = 0;
    this.isDragging = false;

    this.startDrag = this.startDrag.bind(this);
    this.moveDrag = this.moveDrag.bind(this);
    this.endDrag = this.endDrag.bind(this);

    this.handleMouseDown = this.handleMouseDown.bind(this);
  }

  init() {
    super.init();

    if (!this.slider || !this.slides.length) {
      return this;
    }

    if (this.withSwipe) {
      this.addSwipeNavigation();
    }

    return this;
  }

  getClientX(event) {
    if (event.changedTouches?.length) {
      return event.changedTouches[0].clientX;
    }

    if (event.touches?.length) {
      return event.touches[0].clientX;
    }

    return event.clientX;
  }

  startDrag(event) {
    if (event.target.closest?.("button")) {
      return;
    }

    this.handleUserAction();

    this.isDragging = true;
    this.startX = this.getClientX(event);
    this.currentX = this.startX;
    this.slider.classList.add("cursor-grabbing");
  }

  moveDrag(event) {
    if (!this.isDragging) {
      return;
    }

    this.currentX = this.getClientX(event);
  }

  endDrag(event) {
    if (!this.isDragging) {
      return;
    }

    this.currentX = this.getClientX(event);

    const difference = this.currentX - this.startX;

    if (Math.abs(difference) >= this.swipeThreshold) {
      if (difference < 0) {
        this.nextSlide();
      } else {
        this.prevSlide();
      }
    }

    this.isDragging = false;
    this.slider.classList.remove("cursor-grabbing");
  }

  handleMouseDown(event) {
    event.preventDefault();
    this.startDrag(event);
  }

  addSwipeNavigation() {
    this.slider.classList.add("cursor-grab", "select-none");
    this.slider.style.touchAction = "pan-y";

    this.slider.addEventListener("touchstart", this.startDrag);
    this.slider.addEventListener("touchmove", this.moveDrag);
    this.slider.addEventListener("touchend", this.endDrag);

    this.slider.addEventListener("mousedown", this.handleMouseDown);
    document.addEventListener("mousemove", this.moveDrag);
    document.addEventListener("mouseup", this.endDrag);
  }
}

export function initSliderOOP(config) {
  const slider = new SwipeSlider(config);

  slider.init();

  return slider;
}
