// ===== NAVBAR SCROLL EFFECT =====
const navbar = document.getElementById('navbar');
let lastScroll = 0;

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;

    // Add shadow and blur when scrolled
    if (currentScroll > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }

    lastScroll = currentScroll;
});

// ===== MOBILE MENU TOGGLE =====
const mobileMenuToggle = document.getElementById('mobileMenuToggle');
const navbarNav = document.querySelector('.navbar-nav');

mobileMenuToggle.addEventListener('click', () => {
    mobileMenuToggle.classList.toggle('active');
    navbarNav.classList.toggle('active');
});

// Close mobile menu when clicking on a nav link
const navLinks = document.querySelectorAll('.nav-link');
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        mobileMenuToggle.classList.remove('active');
        navbarNav.classList.remove('active');
    });
});

// ===== PRODUCT SLIDER FUNCTIONALITY =====
class ProductSlider {
    constructor() {
        this.sliderTrack = document.getElementById('sliderTrack');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.indicators = document.querySelectorAll('.indicator');
        this.cards = document.querySelectorAll('.product-card');

        // Slider state
        this.currentIndex = 0;
        this.totalCards = 4; // Original cards only (excluding duplicates)
        this.isAnimating = false;

        // Calculate cards per view based on screen size
        this.updateCardsPerView();

        // Initialize
        this.init();
    }

    init() {
        // Add event listeners
        this.prevBtn.addEventListener('click', () => this.prev());
        this.nextBtn.addEventListener('click', () => this.next());

        // Indicator clicks
        this.indicators.forEach((indicator, index) => {
            indicator.addEventListener('click', () => this.goToSlide(index));
        });

        // Update on window resize
        window.addEventListener('resize', () => {
            this.updateCardsPerView();
            this.updateSlider(false);
        });

        // Auto-play (optional)
        this.startAutoPlay();

        // Pause autoplay on hover
        this.sliderTrack.addEventListener('mouseenter', () => this.stopAutoPlay());
        this.sliderTrack.addEventListener('mouseleave', () => this.startAutoPlay());

        // Touch support for mobile
        this.addTouchSupport();
    }

    updateCardsPerView() {
        const width = window.innerWidth;
        if (width <= 768) {
            this.cardsPerView = 1;
        } else if (width <= 968) {
            this.cardsPerView = 2;
        } else {
            this.cardsPerView = 3;
        }
    }

    updateSlider(animate = true) {
        if (!animate) {
            this.sliderTrack.style.transition = 'none';
        } else {
            this.sliderTrack.style.transition = 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
        }

        // Calculate offset
        const cardWidth = this.cards[0].offsetWidth;
        const gap = 24; // gap between cards
        const offset = (cardWidth + gap) * this.currentIndex;

        this.sliderTrack.style.transform = `translateX(-${offset}px)`;

        // Update indicators
        this.updateIndicators();

        // Update button states
        this.updateButtons();

        // Reset transition after a brief moment
        setTimeout(() => {
            this.sliderTrack.style.transition = '';
        }, 50);
    }

    updateIndicators() {
        this.indicators.forEach((indicator, index) => {
            indicator.classList.toggle('active', index === this.currentIndex);
        });
    }

    updateButtons() {
        // Disable buttons at the edges (optional - can be removed for infinite loop)
        // For now, we'll keep them enabled since we have duplicate cards
        this.prevBtn.disabled = false;
        this.nextBtn.disabled = false;
    }

    next() {
        if (this.isAnimating) return;
        this.isAnimating = true;

        this.currentIndex++;

        // If we've reached the duplicates, seamlessly loop back
        if (this.currentIndex >= this.totalCards) {
            this.updateSlider();

            setTimeout(() => {
                this.sliderTrack.style.transition = 'none';
                this.currentIndex = 0;
                this.updateSlider(false);
                this.isAnimating = false;
            }, 500);
        } else {
            this.updateSlider();
            setTimeout(() => {
                this.isAnimating = false;
            }, 500);
        }
    }

    prev() {
        if (this.isAnimating) return;
        this.isAnimating = true;

        this.currentIndex--;

        // If we've gone before the first card, loop to the end
        if (this.currentIndex < 0) {
            this.sliderTrack.style.transition = 'none';
            this.currentIndex = this.totalCards - 1;
            this.updateSlider(false);

            setTimeout(() => {
                this.sliderTrack.style.transition = '';
                this.isAnimating = false;
            }, 50);
        } else {
            this.updateSlider();
            setTimeout(() => {
                this.isAnimating = false;
            }, 500);
        }
    }

    goToSlide(index) {
        if (this.isAnimating || index === this.currentIndex) return;
        this.isAnimating = true;

        this.currentIndex = index;
        this.updateSlider();

        setTimeout(() => {
            this.isAnimating = false;
        }, 500);
    }

    startAutoPlay() {
        this.autoPlayInterval = setInterval(() => {
            this.next();
        }, 5000); // Change slide every 5 seconds
    }

    stopAutoPlay() {
        if (this.autoPlayInterval) {
            clearInterval(this.autoPlayInterval);
        }
    }

    addTouchSupport() {
        let touchStartX = 0;
        let touchEndX = 0;

        this.sliderTrack.addEventListener('touchstart', (e) => {
            touchStartX = e.touches[0].clientX;
        }, { passive: true });

        this.sliderTrack.addEventListener('touchmove', (e) => {
            touchEndX = e.touches[0].clientX;
        }, { passive: true });

        this.sliderTrack.addEventListener('touchend', () => {
            const swipeDistance = touchStartX - touchEndX;
            const threshold = 50;

            if (swipeDistance > threshold) {
                this.next();
            } else if (swipeDistance < -threshold) {
                this.prev();
            }
        });
    }
}

// Initialize slider when DOM is loaded
const slider = new ProductSlider();

// ===== SCROLL-TRIGGERED ANIMATIONS =====
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, observerOptions);

// Observe elements with fade-in class
document.addEventListener('DOMContentLoaded', () => {
    const fadeElements = document.querySelectorAll('.fade-in');
    fadeElements.forEach(el => observer.observe(el));

    // Add fade-in class to product cards
    const productCards = document.querySelectorAll('.product-card');
    productCards.forEach((card, index) => {
        card.classList.add('fade-in');
        card.style.transitionDelay = `${index * 0.1}s`;
        observer.observe(card);
    });

    // Observe about section
    const aboutSection = document.querySelector('.about');
    if (aboutSection) {
        aboutSection.classList.add('fade-in');
        observer.observe(aboutSection);
    }
});

// ===== SMOOTH SCROLL FOR ANCHOR LINKS =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const offsetTop = target.offsetTop - 80; // Account for fixed navbar
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    });
});

// ===== BUTTON INTERACTIONS =====
// Add ripple effect to buttons
const buttons = document.querySelectorAll('button');
buttons.forEach(button => {
    button.addEventListener('click', function (e) {
        const ripple = document.createElement('span');
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;

        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';
        ripple.classList.add('ripple');

        this.appendChild(ripple);

        setTimeout(() => {
            ripple.remove();
        }, 600);
    });
});

// Add ripple effect styles dynamically
const style = document.createElement('style');
style.textContent = `
    button {
        position: relative;
        overflow: hidden;
    }
    
    .ripple {
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.6);
        transform: scale(0);
        animation: ripple-animation 0.6s ease-out;
        pointer-events: none;
    }
    
    @keyframes ripple-animation {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// ===== PRODUCT BUTTON INTERACTIONS =====
const productButtons = document.querySelectorAll('.product-btn');
productButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const productName = btn.closest('.product-card').querySelector('.product-name').textContent;
        alert(`Viewing details for: ${productName}`);
        // In a real application, this would navigate to a product detail page
    });
});

// ===== HERO CTA BUTTON =====
const heroCta = document.querySelector('.hero-cta');
if (heroCta) {
    heroCta.addEventListener('click', () => {
        const productsSection = document.getElementById('products');
        if (productsSection) {
            const offsetTop = productsSection.offsetTop - 80;
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    });
}

// ===== CONTACT FORM VALIDATION AND SUBMISSION =====
const contactForm = document.getElementById('contactForm');
const successMessage = document.getElementById('successMessage');

// Form validation functions
const validators = {
    name: (value) => {
        if (!value.trim()) return 'Name is required';
        if (value.trim().length < 2) return 'Name must be at least 2 characters';
        return '';
    },
    email: (value) => {
        if (!value.trim()) return 'Email is required';
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) return 'Please enter a valid email address';
        return '';
    },
    phone: (value) => {
        // Phone is optional, but if provided, validate format
        if (value.trim() && value.trim().length < 10) {
            return 'Please enter a valid phone number';
        }
        return '';
    },
    subject: (value) => {
        if (!value) return 'Please select a subject';
        return '';
    },
    message: (value) => {
        if (!value.trim()) return 'Message is required';
        if (value.trim().length < 10) return 'Message must be at least 10 characters';
        return '';
    }
};

// Real-time validation
function validateField(fieldName, value) {
    const error = validators[fieldName](value);
    const errorElement = document.getElementById(`${fieldName}Error`);
    const inputElement = document.getElementById(fieldName);

    if (error) {
        errorElement.textContent = error;
        inputElement.classList.add('error');
        return false;
    } else {
        errorElement.textContent = '';
        inputElement.classList.remove('error');
        return true;
    }
}

// Add real-time validation listeners
if (contactForm) {
    ['name', 'email', 'phone', 'subject', 'message'].forEach(fieldName => {
        const field = document.getElementById(fieldName);
        if (field) {
            field.addEventListener('blur', () => {
                validateField(fieldName, field.value);
            });

            field.addEventListener('input', () => {
                // Clear error on input
                if (field.classList.contains('error')) {
                    validateField(fieldName, field.value);
                }
            });
        }
    });

    // Form submission
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Validate all fields
        const formData = {
            name: document.getElementById('name').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            subject: document.getElementById('subject').value,
            message: document.getElementById('message').value
        };

        let isValid = true;
        Object.keys(formData).forEach(fieldName => {
            if (!validateField(fieldName, formData[fieldName])) {
                isValid = false;
            }
        });

        if (!isValid) {
            return;
        }

        // Disable submit button
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const originalBtnText = submitBtn.querySelector('.btn-text').textContent;
        submitBtn.disabled = true;
        submitBtn.querySelector('.btn-text').textContent = 'Sending...';

        // Simulate API call (in a real app, you'd send to a backend)
        try {
            await new Promise(resolve => setTimeout(resolve, 1500));

            // Show success message
            contactForm.classList.add('hidden');
            successMessage.classList.add('show');

            // Reset form
            contactForm.reset();

            // Log form data (in production, this would be sent to a server)
            console.log('Form submitted successfully:', formData);

            // Reset after 5 seconds
            setTimeout(() => {
                successMessage.classList.remove('show');
                contactForm.classList.remove('hidden');
                submitBtn.disabled = false;
                submitBtn.querySelector('.btn-text').textContent = originalBtnText;
            }, 5000);

        } catch (error) {
            console.error('Error submitting form:', error);
            alert('There was an error sending your message. Please try again.');
            submitBtn.disabled = false;
            submitBtn.querySelector('.btn-text').textContent = originalBtnText;
        }
    });
}

// ===== PERFORMANCE OPTIMIZATION =====
// Debounce function for resize events
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Use debounced resize handler
window.addEventListener('resize', debounce(() => {
    slider.updateCardsPerView();
    slider.updateSlider(false);
}, 250));

// ===== LOADING ANIMATION =====
window.addEventListener('load', () => {
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 0.5s ease';
        document.body.style.opacity = '1';
    }, 100);
});

console.log('✨ Landing page initialized successfully!');
