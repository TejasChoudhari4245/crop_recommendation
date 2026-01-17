// about.js - Interactive features for About page

document.addEventListener('DOMContentLoaded', function() {
    // Initialize AOS (Animate On Scroll) for timeline items
    initScrollAnimations();
    
    // Initialize team card hover effects
    initTeamCards();
    
    // Initialize value cards interaction
    initValueCards();
    
    // Initialize floating badge animation
    initFloatingBadge();
    
    // Initialize smooth scrolling for internal links
    initSmoothScroll();
    
    // Initialize statistics counter animation
    initCounters();
});

// Initialize scroll animations
function initScrollAnimations() {
    const timelineItems = document.querySelectorAll('.timeline-item');
    const valueItems = document.querySelectorAll('.value-item');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, {
        threshold: 0.1
    });
    
    timelineItems.forEach(item => {
        item.style.opacity = '0';
        item.style.transform = 'translateY(30px)';
        item.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        observer.observe(item);
    });
    
    valueItems.forEach(item => {
        item.style.opacity = '0';
        item.style.transform = 'translateY(30px)';
        item.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        observer.observe(item);
    });
}

// Team cards hover effect enhancement
function initTeamCards() {
    const teamCards = document.querySelectorAll('.team-card');
    
    teamCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.zIndex = '10';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.zIndex = '1';
        });
    });
}

// Value cards interaction
function initValueCards() {
    const valueCards = document.querySelectorAll('.value-item');
    
    valueCards.forEach(card => {
        card.addEventListener('click', function() {
            // Remove active class from all cards
            valueCards.forEach(c => c.classList.remove('active'));
            
            // Add active class to clicked card
            this.classList.add('active');
            
            // Animate the icon
            const icon = this.querySelector('.value-icon');
            icon.style.transform = 'scale(1.1)';
            
            setTimeout(() => {
                icon.style.transform = 'scale(1)';
            }, 300);
        });
    });
}

// Floating badge animation
function initFloatingBadge() {
    const badge = document.querySelector('.floating-badge');
    if (!badge) return;
    
    let angle = 0;
    
    function animateBadge() {
        angle += 0.5;
        const y = Math.sin(angle * Math.PI / 180) * 10;
        badge.style.transform = `translateY(${y}px)`;
        requestAnimationFrame(animateBadge);
    }
    
    animateBadge();
}

// Smooth scrolling for anchor links
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href === '#' || href.startsWith('#!')) return;
            
            e.preventDefault();
            const targetElement = document.querySelector(href);
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Statistics counter animation
function initCounters() {
    const statCards = document.querySelectorAll('.stat-card h3');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counter = entry.target;
                const target = parseInt(counter.textContent);
                animateCounter(counter, target);
                observer.unobserve(counter);
            }
        });
    }, {
        threshold: 0.5
    });
    
    statCards.forEach(card => observer.observe(card));
}

function animateCounter(element, target) {
    let current = 0;
    const increment = target / 100;
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            element.textContent = target;
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current);
        }
    }, 20);
}

// Parallax effect for hero section
function initParallax() {
    const heroSection = document.querySelector('.about-hero');
    if (!heroSection) return;
    
    window.addEventListener('scroll', function() {
        const scrolled = window.pageYOffset;
        const rate = scrolled * -0.5;
        heroSection.style.backgroundPositionY = rate + 'px';
    });
}

// Initialize when page loads
window.addEventListener('load', function() {
    // Add loading animation
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s ease';
    
    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);
    
    // Initialize parallax
    initParallax();
});