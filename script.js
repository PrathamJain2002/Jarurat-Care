// ============================================
// Smooth Scrolling for Navigation Links
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    // Smooth scroll for navigation links
    const navLinks = document.querySelectorAll('.nav-link, .cta-button');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            // Only handle anchor links
            if (href.startsWith('#')) {
                e.preventDefault();
                const targetId = href.substring(1);
                const targetSection = document.getElementById(targetId);
                
                if (targetSection) {
                    const navHeight = document.querySelector('.navbar').offsetHeight;
                    const targetPosition = targetSection.offsetTop - navHeight;
                    
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });
});

// ============================================
// Contact Form Validation & Submission
// ============================================
const contactForm = document.getElementById('contactForm');

contactForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Get form fields
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const message = document.getElementById('message').value.trim();
    
    // Validation
    if (!name || !email || !message) {
        showAlert('Please fill in all required fields.', 'error');
        return;
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showAlert('Please enter a valid email address.', 'error');
        return;
    }
    
    // Show success message
    showAlert('Thank you for reaching out! We\'ll get back to you soon. 💜', 'success');
    
    // Reset form
    contactForm.reset();
});

// ============================================
// Alert Function
// ============================================
function showAlert(message, type) {
    // Remove existing alerts
    const existingAlert = document.querySelector('.alert');
    if (existingAlert) {
        existingAlert.remove();
    }
    
    // Create alert element
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    
    // Style the alert
    alert.style.cssText = `
        position: fixed;
        top: 100px;
        left: 50%;
        transform: translateX(-50%);
        background-color: ${type === 'success' ? '#4caf50' : '#f44336'};
        color: white;
        padding: 1rem 2rem;
        border-radius: 50px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
        z-index: 10000;
        font-weight: 600;
        animation: slideDown 0.3s ease-out;
        max-width: 90%;
        text-align: center;
    `;
    
    // Add animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideDown {
            from {
                opacity: 0;
                transform: translateX(-50%) translateY(-20px);
            }
            to {
                opacity: 1;
                transform: translateX(-50%) translateY(0);
            }
        }
    `;
    document.head.appendChild(style);
    
    // Append to body
    document.body.appendChild(alert);
    
    // Remove after 5 seconds
    setTimeout(() => {
        alert.style.animation = 'slideUp 0.3s ease-out';
        setTimeout(() => {
            alert.remove();
        }, 300);
    }, 5000);
}

// ============================================
// Live Quotes API Integration
// ============================================
const quotesContainer = document.getElementById('quotesContainer');
const refreshButton = document.getElementById('refreshQuotes');

// Function to fetch and display quotes using multiple API fallbacks
async function fetchQuotes() {
    try {
        // Show loading state
        quotesContainer.innerHTML = `
            <div class="quote-card loading">
                <p>Loading inspirational quotes...</p>
            </div>
        `;
        
        // Try multiple quote APIs with fallback
        let quotes = [];
        let apiUrls = [
            'https://api.quotable.io/quotes/random?limit=3',
            'https://zenquotes.io/api/quotes',
            'https://api.quotable.io/quotes?limit=50'
        ];
        
        // Try first API (quotable.io - random quotes)
        try {
            const response = await fetch(apiUrls[0]);
            if (response.ok) {
                const data = await response.json();
                quotes = data.map(q => ({ text: q.content, author: q.author }));
            } else {
                throw new Error('API 1 failed');
            }
        } catch (e) {
            // Try second API (zenquotes.io)
            try {
                const response = await fetch(apiUrls[1]);
                if (response.ok) {
                    const data = await response.json();
                    quotes = data.map(q => ({ text: q.q, author: q.a }));
                } else {
                    throw new Error('API 2 failed');
                }
            } catch (e2) {
                // Try third API (quotable.io - all quotes, then randomize)
                try {
                    const response = await fetch(apiUrls[2]);
                    if (response.ok) {
                        const data = await response.json();
                        const allQuotes = data.results || data;
                        const shuffled = [...allQuotes].sort(() => 0.5 - Math.random());
                        quotes = shuffled.slice(0, 3).map(q => ({ 
                            text: q.content || q.text, 
                            author: q.author || 'Unknown' 
                        }));
                    } else {
                        throw new Error('All APIs failed');
                    }
                } catch (e3) {
                    // Use fallback quotes
                    quotes = getFallbackQuotes();
                }
            }
        }
        
        // Display quotes
        displayQuotes(quotes);
        
    } catch (error) {
        console.error('Error fetching quotes:', error);
        // Use fallback quotes
        const fallbackQuotes = getFallbackQuotes();
        displayQuotes(fallbackQuotes);
    }
}

// Fallback quotes if API fails
function getFallbackQuotes() {
    return [
        { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
        { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
        { text: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius" }
    ];
}

// Function to get random quotes from array
function getRandomQuotes(quotes, count) {
    const shuffled = [...quotes].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
}

// Function to display quotes in the container
function displayQuotes(quotes) {
    quotesContainer.innerHTML = '';
    
    quotes.forEach((quote, index) => {
        const quoteCard = document.createElement('div');
        quoteCard.className = 'quote-card';
        quoteCard.style.animation = `fadeIn 0.6s ease-out ${index * 0.2}s both`;
        
        // Clean author name (remove ", type.fit" if present)
        const author = quote.author ? quote.author.replace(', type.fit', '').trim() : 'Unknown';
        
        quoteCard.innerHTML = `
            <p class="quote-text">${quote.text}</p>
            <p class="quote-author">— ${author}</p>
        `;
        
        quotesContainer.appendChild(quoteCard);
    });
}

// Event listener for refresh button
refreshButton.addEventListener('click', function() {
    // Add loading animation to button
    this.textContent = 'Refreshing...';
    this.disabled = true;
    
    fetchQuotes().then(() => {
        this.textContent = 'Refresh Quotes';
        this.disabled = false;
    });
});

// Load quotes on page load
fetchQuotes();

// ============================================
// Navbar Scroll Effect (Optional Enhancement)
// ============================================
window.addEventListener('scroll', function() {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 50) {
        navbar.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.15)';
    } else {
        navbar.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
    }
});

// ============================================
// Intersection Observer for Fade-in Animations
// ============================================
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// ============================================
// Testimonials Data & Display
// ============================================
const testimonialsContainer = document.getElementById('testimonialsContainer');
const refreshTestimonialsButton = document.getElementById('refreshTestimonials');

// Curated testimonials data (inspired by real survivor stories)
const testimonialsData = [
    {
        text: "Early detection saved my life. I'm grateful for the support I received during my journey. Never give up hope!",
        name: "Sarah M.",
        details: "Breast Cancer Survivor, 3 years cancer-free"
    },
    {
        text: "The support from this community gave me strength when I needed it most. You're not alone in this fight.",
        name: "Michael R.",
        details: "Prostate Cancer Survivor, 5 years cancer-free"
    },
    {
        text: "Every day is a gift. My diagnosis taught me to appreciate life and cherish every moment with loved ones.",
        name: "Emily K.",
        details: "Lung Cancer Survivor, 2 years cancer-free"
    },
    {
        text: "The journey was tough, but the support I received made all the difference. Stay strong and keep fighting!",
        name: "David L.",
        details: "Colon Cancer Survivor, 4 years cancer-free"
    },
    {
        text: "Awareness and early screening are crucial. I'm here today because I didn't ignore the warning signs.",
        name: "Jennifer T.",
        details: "Cervical Cancer Survivor, 6 years cancer-free"
    },
    {
        text: "Hope is the strongest medicine. With the right support and treatment, miracles can happen.",
        name: "Robert H.",
        details: "Leukemia Survivor, 7 years cancer-free"
    },
    {
        text: "My family and the support network kept me going through the darkest days. You can overcome this!",
        name: "Lisa P.",
        details: "Ovarian Cancer Survivor, 3 years cancer-free"
    },
    {
        text: "Never underestimate the power of a positive mindset and a strong support system. You've got this!",
        name: "James W.",
        details: "Skin Cancer Survivor, 5 years cancer-free"
    }
];

// Function to display testimonials
function displayTestimonials(count = 3) {
    testimonialsContainer.innerHTML = '';
    
    // Get random testimonials
    const shuffled = [...testimonialsData].sort(() => 0.5 - Math.random());
    const selectedTestimonials = shuffled.slice(0, count);
    
    selectedTestimonials.forEach((testimonial, index) => {
        const testimonialCard = document.createElement('div');
        testimonialCard.className = 'testimonial-card';
        testimonialCard.style.animation = `fadeIn 0.6s ease-out ${index * 0.2}s both`;
        
        testimonialCard.innerHTML = `
            <div class="testimonial-icon">💜</div>
            <p class="testimonial-text">"${testimonial.text}"</p>
            <div class="testimonial-author">
                <div class="author-info">
                    <div class="author-name">${testimonial.name}</div>
                    <div class="author-details">${testimonial.details}</div>
                </div>
            </div>
        `;
        
        testimonialsContainer.appendChild(testimonialCard);
    });
}

// Event listener for refresh testimonials button
if (refreshTestimonialsButton) {
    refreshTestimonialsButton.addEventListener('click', function() {
        this.textContent = 'Loading...';
        this.disabled = true;
        
        setTimeout(() => {
            displayTestimonials(3);
            this.textContent = 'Load More Stories';
            this.disabled = false;
        }, 500);
    });
}

// Load testimonials on page load
if (testimonialsContainer) {
    displayTestimonials(3);
}

// Observe sections for scroll animations
document.addEventListener('DOMContentLoaded', function() {
    const sections = document.querySelectorAll('.quotes-section, .testimonials-section, .contact-section');
    
    sections.forEach(section => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(20px)';
        section.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
        observer.observe(section);
    });
});

