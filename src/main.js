import { ButterflyAnimation } from './butterfly.js'

document.addEventListener('DOMContentLoaded', () => {
  // Année du footer toujours à jour
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Initialize Butterfly Canvas Animation
  const bgCanvas = document.getElementById('bg-canvas');
  if (bgCanvas) {
    new ButterflyAnimation('bg-canvas', 'fg-canvas');
  }

  // Smooth scroll for nav links (optional enhancements over CSS native smooth scroll)
  const links = document.querySelectorAll('.nav-links a');
  links.forEach(link => {
    link.addEventListener('click', (e) => {
      // Allow native CSS smooth scroll to handle it mostly, but just in case
      const href = link.getAttribute('href');
      if (href.startsWith('#')) {
        const target = document.querySelector(href);
        if (target) {
          // Additional logic could go here
        }
      }
    });
  });

  // Example functionality: adding slightly delayed hover effect loading or Intersection Observers for fade-ins.
  const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px"
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }
    });
  }, observerOptions);

  // Apply hidden state initially
  const elementsToAnimate = document.querySelectorAll('.section-title, .project-card, .about-text');
  elementsToAnimate.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
    observer.observe(el);
  });
});
