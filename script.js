// Utility Functions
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

// Email Validation
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Simple form validation helper (Netlify handles submission)
function validateAndPrepareForm(form) {
  const emailInput = form.querySelector('input[type="email"]');
  const email = emailInput.value.trim();
  
  if (!isValidEmail(email)) {
    showNotification('Please enter a valid email address', 'error');
    return false;
  }
  
  return true;
}

// Netlify handles form submissions automatically
// Local storage provides backup tracking

// Notification System
function showNotification(message, type = 'info') {
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.innerHTML = `
    <div class="notification-content">
      <span class="notification-message">${message}</span>
      <button class="notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
    </div>
  `;
  
  document.body.appendChild(notification);
  
  // Trigger animation
  requestAnimationFrame(() => {
    notification.classList.add('show');
  });
  
  // Auto remove after 5 seconds
  setTimeout(() => {
    notification.classList.add('hide');
    setTimeout(() => notification.remove(), 300);
  }, 5000);
}

// Mobile Menu Toggle
function setupMobileMenu() {
  const toggle = document.querySelector('.mobile-menu-toggle');
  const navLinks = document.querySelector('.nav-links');
  
  if (toggle && navLinks) {
    toggle.addEventListener('click', () => {
      toggle.classList.toggle('active');
      navLinks.classList.toggle('active');
      document.body.classList.toggle('menu-open');
    });
  }
}

// Smooth Scroll for Navigation Links
function setupSmoothScroll() {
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
}

// Header Scroll Effect
function setupHeaderScroll() {
  const header = document.querySelector('.site-header');
  let lastScrollY = window.scrollY;
  
  const updateHeader = debounce(() => {
    const scrollY = window.scrollY;
    
    if (scrollY > 100) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
    
    if (scrollY > lastScrollY && scrollY > 100) {
      header.classList.add('hidden');
    } else {
      header.classList.remove('hidden');
    }
    
    lastScrollY = scrollY;
  }, 10);
  
  window.addEventListener('scroll', updateHeader);
}

// Intersection Observer for Animations
function setupScrollAnimations() {
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate-in');
      }
    });
  }, observerOptions);
  
  // Observe elements that should animate
  document.querySelectorAll('.feature-card, .step, .hero-visual').forEach(el => {
    el.classList.add('animate-on-scroll');
    observer.observe(el);
  });
}

// Waitlist Counter Animation
function animateWaitlistCounter() {
  const statNumbers = document.querySelectorAll('.stat-number');
  
  statNumbers.forEach(stat => {
    const text = stat.textContent;
    const number = parseInt(text.replace(/\D/g, ''));
    
    if (number) {
      let current = 0;
      const increment = number / 50;
      const timer = setInterval(() => {
        current += increment;
        if (current >= number) {
          current = number;
          clearInterval(timer);
        }
        stat.textContent = text.replace(number.toString(), Math.floor(current).toString());
      }, 30);
    }
  });
}

// Event Listeners
document.addEventListener('DOMContentLoaded', function() {
  // Setup mobile menu
  setupMobileMenu();
  
  // Setup smooth scrolling
  setupSmoothScroll();
  
  // Setup header scroll effects
  setupHeaderScroll();
  
  // Setup scroll animations
  setupScrollAnimations();
  
  // Handle waitlist form submissions
  const waitlistForms = document.querySelectorAll('#waitlist-form, #cta-form');
  waitlistForms.forEach(form => {
    form.addEventListener('submit', function(e) {
      const emailInput = this.querySelector('input[type="email"]');
      const email = emailInput.value.trim();
      
      if (!isValidEmail(email)) {
        e.preventDefault();
        showNotification('Please enter a valid email address', 'error');
        return;
      }
      
      // Store selected plan in form before submission
      const selectedPlan = localStorage.getItem('selected_plan') || 'Not specified';
      const planInput = this.querySelector('input[name="plan"]');
      if (planInput) {
        planInput.value = selectedPlan;
      }
      
      // Store timestamp
      const timestampInput = this.querySelector('input[name="timestamp"]');
      if (timestampInput) {
        timestampInput.value = new Date().toISOString();
      }
      
      // Store locally as backup
      const signups = JSON.parse(localStorage.getItem('museup_waitlist') || '[]');
      signups.push({
        email,
        plan: selectedPlan,
        timestamp: new Date().toISOString(),
        id: Date.now()
      });
      localStorage.setItem('museup_waitlist', JSON.stringify(signups));
      localStorage.removeItem('selected_plan');
      
      // Show success message after form submits
      setTimeout(() => {
        showNotification('Welcome to the MuseUp waitlist! 🎵', 'success');
      }, 100);
      
      // Let Netlify handle the actual submission (don't prevent default)
    });
  });
  
  // Handle pricing button clicks
  const planButtons = document.querySelectorAll('.plan-button');
  planButtons.forEach(button => {
    button.addEventListener('click', function(e) {
      e.preventDefault();
      
      // Get plan name from the card
      const planCard = this.closest('.pricing-card');
      const planName = planCard.querySelector('.plan-name').textContent;
      
      // Scroll to waitlist form and focus
      const waitlistSection = document.querySelector('#waitlist');
      const emailInput = waitlistSection.querySelector('input[type="email"]');
      
      waitlistSection.scrollIntoView({ behavior: 'smooth' });
      
      // Add plan preference to local storage for form submission
      localStorage.setItem('selected_plan', planName);
      
      setTimeout(() => {
        emailInput.focus();
        showNotification(`Great choice! Join the waitlist to get early access to the ${planName} plan 🎵`, 'success');
      }, 800);
    });
  });
  
  // Animate counters when they come into view
  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateWaitlistCounter();
        statsObserver.unobserve(entry.target);
      }
    });
  });
  
  const heroStats = document.querySelector('.hero-stats');
  if (heroStats) {
    statsObserver.observe(heroStats);
  }
  
  // Add loading class to buttons on click
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', function() {
      if (this.type !== 'submit') {
        this.classList.add('loading');
        setTimeout(() => this.classList.remove('loading'), 2000);
      }
    });
  });
});

// Add CSS for animations and notifications
const additionalStyles = `
  .notification {
    position: fixed;
    top: 20px;
    right: 20px;
    background: var(--card-bg);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-md);
    padding: 1rem;
    max-width: 400px;
    z-index: 9999;
    transform: translateX(100%);
    opacity: 0;
    transition: all 0.3s ease;
    backdrop-filter: blur(20px);
  }
  
  .notification.show {
    transform: translateX(0);
    opacity: 1;
  }
  
  .notification.hide {
    transform: translateX(100%);
    opacity: 0;
  }
  
  .notification-success {
    border-left: 4px solid var(--primary-purple);
  }
  
  .notification-error {
    border-left: 4px solid #ef4444;
  }
  
  .notification-content {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
  }
  
  .notification-close {
    background: none;
    border: none;
    color: var(--text-muted);
    font-size: 1.25rem;
    cursor: pointer;
    padding: 0;
    width: 20px;
    height: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  
  .btn.success {
    background: #22c55e !important;
  }
  
  .animate-on-scroll {
    opacity: 0;
    transform: translateY(20px);
    transition: all 0.6s ease;
  }
  
  .animate-on-scroll.animate-in {
    opacity: 1;
    transform: translateY(0);
  }
  
  .site-header.scrolled {
    background: rgba(10, 10, 10, 0.95);
  }
  
  .site-header.hidden {
    transform: translateY(-100%);
  }
  
  @media (max-width: 768px) {
    .nav-links {
      position: fixed;
      top: 100%;
      left: 0;
      right: 0;
      background: rgba(10, 10, 10, 0.98);
      backdrop-filter: blur(20px);
      border-top: 1px solid var(--border-color);
      flex-direction: column;
      padding: 2rem;
      gap: 1rem;
      transform: translateY(-100%);
      opacity: 0;
      visibility: hidden;
      transition: all 0.3s ease;
    }
    
    .nav-links.active {
      transform: translateY(0);
      opacity: 1;
      visibility: visible;
    }
    
    .mobile-menu-toggle.active span:nth-child(1) {
      transform: rotate(45deg) translate(5px, 5px);
    }
    
    .mobile-menu-toggle.active span:nth-child(2) {
      opacity: 0;
    }
    
    .mobile-menu-toggle.active span:nth-child(3) {
      transform: rotate(-45deg) translate(7px, -6px);
    }
    
    body.menu-open {
      overflow: hidden;
    }
  }
`;

// Inject additional styles
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);
