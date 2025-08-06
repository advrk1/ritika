
// Navbar scroll effect
window.addEventListener('scroll', function() {
    const navbar = document.getElementById('navbar');
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// Mobile menu toggle
const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('nav-menu');

hamburger.addEventListener('click', function() {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
});

// Close mobile menu when clicking on a link
document.querySelectorAll('.nav-item a').forEach(link => {
    link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
    });
});

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Add interactive hover effects to buttons
document.querySelectorAll('.btn').forEach(button => {
    button.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-3px) scale(1.05)';
    });
    
    button.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0) scale(1)';
    });
});


// services slider


      // Services Slider Implementation
      class ServicesSlider {
            constructor() {
              this.slider = document.getElementById("servicesSlider");
              this.prevBtn = document.getElementById("prevBtn");
              this.nextBtn = document.getElementById("nextBtn");
              this.dotsContainer = document.getElementById("sliderDots");
              this.originalCards = Array.from(
                this.slider.querySelectorAll(".service-card")
              );
              this.currentSlide = 0;
              this.totalCards = this.originalCards.length;
              this.cardsPerView = this.getCardsPerView();
              this.isTransitioning = false;

              this.init();
            }

            getCardsPerView() {
              if (window.innerWidth >= 1024) return 4; // Desktop
              if (window.innerWidth >= 768) return 3; // Tablet
              return 2; // Mobile
            }

            init() {
              this.createInfiniteLoop();
              this.createDots();
              this.bindEvents();
              this.updateSlider();

              // Handle window resize
              window.addEventListener("resize", () => {
                this.handleResize();
              });
            }

            createInfiniteLoop() {
              // Clear existing cards
              this.slider.innerHTML = "";

              // Create enough clones for smooth infinite loop
              const totalClones = this.cardsPerView * 3; // Show current + next + prev sets
              const clonedCards = [];

              // Create clones by repeating the original cards
              for (let i = 0; i < totalClones; i++) {
                const cardIndex = i % this.totalCards;
                const clonedCard =
                  this.originalCards[cardIndex].cloneNode(true);
                clonedCards.push(clonedCard);
                this.slider.appendChild(clonedCard);
              }

              // Set initial position to show the "first" set (which is actually the middle set)
              this.currentSlide = this.cardsPerView;
              this.slider.style.transform = `translateX(-${
                (100 / this.cardsPerView) * this.currentSlide
              }%)`;
            }

            createDots() {
              this.dotsContainer.innerHTML = "";

              // Create dots based on original cards, not clones
              for (let i = 0; i < this.totalCards; i++) {
                const dot = document.createElement("div");
                dot.classList.add("dot");
                if (i === 0) dot.classList.add("active");
                dot.addEventListener("click", () => this.goToSlide(i));
                this.dotsContainer.appendChild(dot);
              }
            }

            bindEvents() {
              this.prevBtn.addEventListener("click", () =>
                this.previousSlide()
              );
              this.nextBtn.addEventListener("click", () => this.nextSlide());

              // Touch/swipe support
              let startX = 0;
              let endX = 0;

              this.slider.addEventListener("touchstart", (e) => {
                startX = e.touches[0].clientX;
              });

              this.slider.addEventListener("touchend", (e) => {
                endX = e.changedTouches[0].clientX;
                this.handleSwipe(startX, endX);
              });

              // Listen for transition end to handle infinite loop reset
              this.slider.addEventListener("transitionend", () => {
                this.handleInfiniteLoop();
              });
            }

            handleSwipe(startX, endX) {
              const difference = startX - endX;
              const threshold = 50;

              if (Math.abs(difference) > threshold && !this.isTransitioning) {
                if (difference > 0) {
                  this.nextSlide();
                } else {
                  this.previousSlide();
                }
              }
            }

            nextSlide() {
              if (this.isTransitioning) return;

              this.isTransitioning = true;
              this.currentSlide++;
              this.updateSliderPosition();
              this.updateDots("next");
            }

            previousSlide() {
              if (this.isTransitioning) return;

              this.isTransitioning = true;
              this.currentSlide--;
              this.updateSliderPosition();
              this.updateDots("prev");
            }

            goToSlide(slideIndex) {
              if (this.isTransitioning) return;

              this.isTransitioning = true;
              // Calculate the closest clone of the target slide
              const currentLogicalSlide =
                (this.currentSlide - this.cardsPerView) % this.totalCards;
              const targetSlide = slideIndex;
              const diff = targetSlide - currentLogicalSlide;

              this.currentSlide += diff;
              this.updateSliderPosition();
              this.updateDots("direct", slideIndex);
            }

            updateSliderPosition() {
              const translateX = -(
                (100 / this.cardsPerView) *
                this.currentSlide
              );
              this.slider.style.transform = `translateX(${translateX}%)`;
            }

            updateDots(direction, targetIndex = null) {
              const dots = this.dotsContainer.querySelectorAll(".dot");
              let activeIndex;

              if (targetIndex !== null) {
                activeIndex = targetIndex;
              } else {
                // Calculate logical position based on original cards
                const logicalSlide =
                  (this.currentSlide - this.cardsPerView) % this.totalCards;
                activeIndex =
                  logicalSlide < 0
                    ? this.totalCards + logicalSlide
                    : logicalSlide;
              }

              dots.forEach((dot, index) => {
                dot.classList.toggle("active", index === activeIndex);
              });
            }

            handleInfiniteLoop() {
              this.isTransitioning = false;

              // Check if we need to reset position for infinite loop
              const totalClones = this.cardsPerView * 3;

              if (this.currentSlide >= totalClones - this.cardsPerView) {
                // We're at the end, jump back to the beginning (without animation)
                this.slider.style.transition = "none";
                this.currentSlide = this.cardsPerView;
                this.updateSliderPosition();
                // Force reflow and restore transition
                this.slider.offsetHeight;
                this.slider.style.transition = "transform 0.5s ease";
              } else if (this.currentSlide <= 0) {
                // We're at the beginning, jump to the end (without animation)
                this.slider.style.transition = "none";
                this.currentSlide = totalClones - this.cardsPerView * 2;
                this.updateSliderPosition();
                // Force reflow and restore transition
                this.slider.offsetHeight;
                this.slider.style.transition = "transform 0.5s ease";
              }
            }

            handleResize() {
              const oldCardsPerView = this.cardsPerView;
              this.cardsPerView = this.getCardsPerView();

              if (oldCardsPerView !== this.cardsPerView) {
                // Recreate infinite loop with new cards per view
                this.createInfiniteLoop();
                this.createDots();
                this.updateSlider();
              }
            }

            updateSlider() {
              this.updateDots("direct", 0);
            }
          }

          // Initialize services slider
          new ServicesSlider();


        //   testimonal

        const imgTrack = document.getElementById('imgSliderTrack');

        function slideImages(dir) {
          const cardWidth = imgTrack.querySelector('.imgsliderbp-card').offsetWidth + 20;
          imgTrack.scrollLeft += dir * cardWidth;
        }



        const bpSliderTrack = document.getElementById("bp-sliderTrack");
        const bpSlides = document.querySelectorAll(".bp-slide");
        const bpPrevBtn = document.querySelector(".bp-prev");
        const bpNextBtn = document.querySelector(".bp-next");
      
        let bpIndex = 0;
      
        function bpUpdateSlider() {
          bpSliderTrack.style.transform = `translateX(-${bpIndex * 100}%)`;
        }
      
        function bpNextSlide() {
          bpIndex = (bpIndex + 1) % bpSlides.length;
          bpUpdateSlider();
        }
      
        function bpPrevSlide() {
          bpIndex = (bpIndex - 1 + bpSlides.length) % bpSlides.length;
          bpUpdateSlider();
        }
      
        bpNextBtn.addEventListener("click", bpNextSlide);
        bpPrevBtn.addEventListener("click", bpPrevSlide);
      
        setInterval(bpNextSlide, 5000)