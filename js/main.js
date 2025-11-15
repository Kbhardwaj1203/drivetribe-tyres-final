// ======================================
// DRIVETRIBE TYRES - Main JavaScript
// ======================================

console.log('🚀 main.js loaded');

// Wait for DOM to load
document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ DOM Content Loaded - Initializing...');
    
    // ========== Hamburger Menu Functionality ==========
    const hamburgerBtn = document.getElementById('hamburgerBtn');
    const navMenu = document.getElementById('navMenu');
    const mobileOverlay = document.getElementById('mobileOverlay');
    
    
    if (hamburgerBtn && navMenu && mobileOverlay) {
        hamburgerBtn.addEventListener('click', function() {
            // Toggle active classes
            hamburgerBtn.classList.toggle('active');
            navMenu.classList.toggle('active');
            mobileOverlay.classList.toggle('active');
            
            // Prevent body scroll when menu is open
            if (navMenu.classList.contains('active')) {
                document.body.style.overflow = 'hidden';
            } else {
                document.body.style.overflow = '';
                // Close all dropdowns when closing menu
                closeAllDropdowns();
            }
        });
        
        // Close menu when clicking overlay
        mobileOverlay.addEventListener('click', function() {
            closeMobileMenu();
        });
        
        // Handle dropdown menus on mobile
        const dropdownItems = document.querySelectorAll('.nav-item.dropdown');
        dropdownItems.forEach(item => {
            const link = item.querySelector('.nav-link');
            if (link) {
                link.addEventListener('click', function(e) {
                    e.preventDefault();
                    e.stopPropagation();
                    
                    // Toggle current dropdown
                    item.classList.toggle('active');
                    
                    // Close other dropdowns
                    dropdownItems.forEach(otherItem => {
                        if (otherItem !== item) {
                            otherItem.classList.remove('active');
                        }
                    });
                });
            }
        });
        
        // Close menu when clicking on non-dropdown nav links
        const navLinks = document.querySelectorAll('.nav-item:not(.dropdown) .nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                closeMobileMenu();
            });
        });
        
        // Close menu when clicking on dropdown sub-links
        const dropdownLinks = document.querySelectorAll('.dropdown-menu a');
        dropdownLinks.forEach(link => {
            link.addEventListener('click', function() {
                closeMobileMenu();
            });
        });
        
        // Function to close mobile menu
        function closeMobileMenu() {
            hamburgerBtn.classList.remove('active');
            navMenu.classList.remove('active');
            mobileOverlay.classList.remove('active');
            document.body.style.overflow = '';
            closeAllDropdowns();
        }
        
        // Function to close all dropdowns
        function closeAllDropdowns() {
            dropdownItems.forEach(item => {
                item.classList.remove('active');
            });
        }
        
        // Close menu on escape key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && navMenu.classList.contains('active')) {
                closeMobileMenu();
            }
        });
    }
    
    // ========== Navigation Scroll Effect ==========
    let lastScroll = 0;
    const navbar = document.querySelector('.navbar');
    
    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;
        
        if (currentScroll > 100) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        
        lastScroll = currentScroll;
    });
    
    // ========== Search Functionality ==========
    const tabBtns = document.querySelectorAll('.tab-btn');
    const searchPanels = document.querySelectorAll('.search-panel');
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const tabName = btn.dataset.tab;
            
            // Don't do anything if already active
            if (btn.classList.contains('active')) {
                return;
            }
            
            // Remove active class from all tabs and panels
            tabBtns.forEach(b => b.classList.remove('active'));
            searchPanels.forEach(p => p.classList.remove('active'));
            
            // Add active class to clicked tab
            btn.classList.add('active');
            
            // Show corresponding panel with a small delay for smooth transition
            setTimeout(() => {
                if (tabName === 'vehicle') {
                    document.getElementById('vehicle-search').classList.add('active');
                } else if (tabName === 'size') {
                    document.getElementById('size-search').classList.add('active');
                }
            }, 50);
        });
    });
    
    
    // ========== Cart Functionality ==========
    let cartCount = 0;
    const cartCountElement = document.querySelector('.cart-count');
    const addToCartBtns = document.querySelectorAll('.btn-add-cart');
    
    addToCartBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Increment cart count
            cartCount++;
            cartCountElement.textContent = cartCount;
            
            // Animate cart icon with CSS
            const cartBtn = document.querySelector('.cart-btn');
            if (cartBtn) {
                cartBtn.style.transform = 'scale(1.2)';
                setTimeout(() => {
                    cartBtn.style.transform = 'scale(1)';
                }, 200);
            }
            
            // Show success message
            showNotification('Product added to cart!', 'success');
        });
    });
    
    // ========== Newsletter Subscription ==========
    const newsletterForm = document.querySelector('.newsletter-form');
    if (newsletterForm) {
        const emailInput = newsletterForm.querySelector('.email-input');
        const subscribeBtn = newsletterForm.querySelector('.btn-subscribe');
        
        subscribeBtn.addEventListener('click', (e) => {
            e.preventDefault();
            
            const email = emailInput.value.trim();
            
            if (validateEmail(email)) {
                // Animate button with CSS
                subscribeBtn.style.transform = 'scale(0.95)';
                setTimeout(() => {
                    subscribeBtn.style.transform = 'scale(1)';
                }, 200);
                
                // Clear input
                emailInput.value = '';
                
                // Show success message
                showNotification('Successfully subscribed to newsletter!', 'success');
            } else {
                // Shake input on error
                emailInput.style.animation = 'shake 0.5s';
                setTimeout(() => {
                    emailInput.style.animation = '';
                }, 500);
                
                showNotification('Please enter a valid email address', 'error');
            }
        });
    }
    
    // ========== Back to Top Button ==========
    const backToTop = document.querySelector('.back-to-top');
    
    window.addEventListener('scroll', () => {
        if (window.pageYOffset > 500) {
            backToTop.classList.add('show');
        } else {
            backToTop.classList.remove('show');
        }
    });
    
    backToTop.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
    
    // ========== Smooth Scroll for Anchor Links ==========
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            
            if (target) {
                const offset = 80;
                const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - offset;
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
    
    // ========== Lazy Loading Images ==========
    const images = document.querySelectorAll('img[data-src]');
    const imageOptions = {
        threshold: 0,
        rootMargin: '0px 0px 50px 0px'
    };
    
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.add('loaded');
                observer.unobserve(img);
                
                // Fade in animation with CSS
                img.style.opacity = '0';
                img.style.transition = 'opacity 0.5s';
                setTimeout(() => {
                    img.style.opacity = '1';
                }, 10);
            }
        });
    }, imageOptions);
    
    images.forEach(img => imageObserver.observe(img));
    
    // ========== Marquee Speed Control ==========
    const marquee = document.querySelector('.marquee-content');
    if (marquee) {
        marquee.addEventListener('mouseenter', () => {
            marquee.style.animationPlayState = 'paused';
        });
        
        marquee.addEventListener('mouseleave', () => {
            marquee.style.animationPlayState = 'running';
        });
    }
    
    // ========== Quick View Modal ==========
    const quickViewBtns = document.querySelectorAll('.quick-view');
    
    quickViewBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            
            const productCard = this.closest('.product-card');
            const productName = productCard.querySelector('.product-name').textContent;
            const productPrice = productCard.querySelector('.price-current').textContent;
            
            // Create modal
            createProductModal(productName, productPrice);
        });
    });
    
    // ========== Helper Functions ==========
    
    // Validate Email
    function validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }
    
    // Show Notification
    function showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        `;
        
        // Style the notification
        Object.assign(notification.style, {
            position: 'fixed',
            top: '100px',
            right: '20px',
            padding: '15px 25px',
            background: type === 'success' ? '#4ecdc4' : type === 'error' ? '#ff6b6b' : '#ffd93d',
            color: '#fff',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            zIndex: '9999',
            fontSize: '16px',
            fontWeight: '600',
            boxShadow: '0 10px 30px rgba(0,0,0,0.3)'
        });
        
        document.body.appendChild(notification);
        
        // Animate in with CSS
        notification.style.transform = 'translateX(100px)';
        notification.style.opacity = '0';
        notification.style.transition = 'transform 0.5s, opacity 0.5s';
        
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
            notification.style.opacity = '1';
        }, 10);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.transform = 'translateX(100px)';
            notification.style.opacity = '0';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
    
    // Create Product Modal
    function createProductModal(name, price) {
        // Create modal overlay
        const overlay = document.createElement('div');
        overlay.className = 'modal-overlay';
        Object.assign(overlay.style, {
            position: 'fixed',
            top: '0',
            left: '0',
            width: '100%',
            height: '100%',
            background: 'rgba(0,0,0,0.8)',
            zIndex: '9998',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
        });
        
        // Create modal content
        const modal = document.createElement('div');
        modal.className = 'modal-content';
        modal.innerHTML = `
            <button class="modal-close">&times;</button>
            <h2>${name}</h2>
            <p class="modal-price">${price}</p>
            <p>Premium quality motorcycle tyre with superior grip and performance.</p>
            <button class="btn btn-primary">Add to Cart</button>
        `;
        
        Object.assign(modal.style, {
            background: '#1a1a1a',
            padding: '40px',
            borderRadius: '20px',
            maxWidth: '500px',
            width: '90%',
            position: 'relative',
            color: '#fff'
        });
        
        overlay.appendChild(modal);
        document.body.appendChild(overlay);
        
        // Animate modal with CSS
        modal.style.transform = 'scale(0)';
        modal.style.opacity = '0';
        modal.style.transition = 'transform 0.5s, opacity 0.5s';
        
        setTimeout(() => {
            modal.style.transform = 'scale(1)';
            modal.style.opacity = '1';
        }, 10);
        
        // Close modal
        const closeBtn = modal.querySelector('.modal-close');
        closeBtn.style.cssText = 'position: absolute; top: 10px; right: 15px; font-size: 30px; cursor: pointer; background: none; border: none; color: #fff;';
        
        const closeModal = () => {
            modal.style.transform = 'scale(0)';
            modal.style.opacity = '0';
            setTimeout(() => overlay.remove(), 300);
        };
        
        closeBtn.addEventListener('click', closeModal);
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) closeModal();
        });
    }
    
    // ========== Performance Optimization ==========
    
    // Debounce function for scroll events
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
    
    // Optimize scroll events
    const optimizedScroll = debounce(() => {
        // Handle scroll-based animations
    }, 100);
    
    window.addEventListener('scroll', optimizedScroll);
    
    // ========== Initialize AOS-like scroll reveal ==========
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    // Observe all elements with data-animate attribute
    document.querySelectorAll('[data-animate]').forEach(el => {
        observer.observe(el);
    });
    
    // ========== Cursor Effects ==========
    // Only add custom cursor on desktop
    if (window.innerWidth > 768) {
        const cursor = document.createElement('div');
        cursor.className = 'custom-cursor';
        Object.assign(cursor.style, {
            position: 'fixed',
            width: '20px',
            height: '20px',
            background: 'rgba(255, 107, 107, 0.5)',
            borderRadius: '50%',
            pointerEvents: 'none',
            zIndex: '10000',
            transform: 'translate(-50%, -50%)',
            transition: 'transform 0.1s, background 0.3s'
        });
        document.body.appendChild(cursor);
        
        document.addEventListener('mousemove', (e) => {
            cursor.style.left = e.clientX + 'px';
            cursor.style.top = e.clientY + 'px';
        });
        
        // Change cursor on hover
        document.querySelectorAll('button, a, .product-card').forEach(el => {
            el.addEventListener('mouseenter', () => {
                cursor.style.transform = 'translate(-50%, -50%) scale(2)';
                cursor.style.background = 'rgba(78, 205, 196, 0.5)';
            });
            
            el.addEventListener('mouseleave', () => {
                cursor.style.transform = 'translate(-50%, -50%) scale(1)';
                cursor.style.background = 'rgba(255, 107, 107, 0.5)';
            });
        });
    }
    
    // ========== User Authentication ==========
    const userBtn = document.querySelector('.user-btn');
    if (userBtn) {
        userBtn.addEventListener('click', () => {
            // Animate button click with CSS
            userBtn.style.transform = 'scale(0.9)';
            setTimeout(() => {
                userBtn.style.transform = 'scale(1)';
                // Redirect to auth page
                window.location.href = 'auth.html';
            }, 200);
        });
    }
    
    // ========== Navbar Search Functionality ==========
    const navSearchForm = document.getElementById('navSearchForm');
    const navSearchInput = document.getElementById('navSearchInput');
    const searchResults = document.getElementById('searchResults');
    let searchTimeout = null;
    let selectedIndex = -1;
    let currentResults = [];
    const API_BASE = (window.API_BASE) ? String(window.API_BASE).replace(/\/$/, '') : 'https://backend.drivetribetyres.com';
    
    console.log('Search elements:', { 
        navSearchForm: !!navSearchForm, 
        navSearchInput: !!navSearchInput, 
        searchResults: !!searchResults 
    });
    
    if (!navSearchForm) {
        console.error('navSearchForm not found! Check if id="navSearchForm" exists in HTML');
    }
    if (!navSearchInput) {
        console.error('navSearchInput not found! Check if id="navSearchInput" exists in HTML');
    }
    if (!searchResults) {
        console.error('searchResults not found! Check if id="searchResults" exists in HTML');
    }
    
    if (navSearchForm && navSearchInput && searchResults) {
        console.log('Search form initialized successfully');
        
        // Handle search input with debounce
        navSearchInput.addEventListener('input', function(e) {
            const query = this.value.trim();
            console.log('Search input event triggered, query:', query);
            
            clearTimeout(searchTimeout);
            selectedIndex = -1;
            
            if (query.length < 1) {
                searchResults.classList.remove('active');
                searchResults.innerHTML = '';
                return;
            }
            
            // Trigger search immediately for better responsiveness
            searchTimeout = setTimeout(() => {
                console.log('Calling performSearch with:', query);
                performSearch(query);
            }, 150);
        });
        
        // Also listen for keyup as fallback
        navSearchInput.addEventListener('keyup', function(e) {
            if (e.key === 'Enter') {
                return; // Let form submission handle this
            }
            const query = this.value.trim();
            if (query.length > 0) {
                clearTimeout(searchTimeout);
                searchTimeout = setTimeout(() => {
                    performSearch(query);
                }, 150);
            }
        });
        
        // Handle form submission
        navSearchForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const query = navSearchInput.value.trim();
            
            if (query.length > 0) {
                // If a result is selected, go to that product
                if (selectedIndex >= 0 && currentResults[selectedIndex]) {
                    window.location.href = `product-detail.html?id=${currentResults[selectedIndex].id}`;
                } else {
                    window.location.href = `product.html?search=${encodeURIComponent(query)}`;
                }
            }
        });
        
        // Handle keyboard navigation
        navSearchInput.addEventListener('keydown', function(e) {
            if (!searchResults.classList.contains('active')) {
                return;
            }
            
            const items = searchResults.querySelectorAll('.search-results-item');
            const footer = searchResults.querySelector('.search-results-footer');
            
            if (e.key === 'Escape') {
                searchResults.classList.remove('active');
                this.blur();
                selectedIndex = -1;
            } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                if (selectedIndex < items.length - 1) {
                    selectedIndex++;
                    updateSelection(items, footer);
                } else if (footer && selectedIndex === items.length - 1) {
                    selectedIndex = items.length; // Select footer
                    updateSelection(items, footer);
                }
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                if (selectedIndex > 0) {
                    selectedIndex--;
                    updateSelection(items, footer);
                } else {
                    selectedIndex = -1;
                    updateSelection(items, footer);
                }
            } else if (e.key === 'Enter' && selectedIndex >= 0) {
                e.preventDefault();
                if (selectedIndex < items.length && items[selectedIndex]) {
                    items[selectedIndex].click();
                } else if (footer && selectedIndex === items.length) {
                    footer.click();
                }
            }
        });
        
        function updateSelection(items, footer) {
            items.forEach((item, index) => {
                item.classList.toggle('selected', index === selectedIndex);
            });
            if (footer) {
                footer.classList.toggle('selected', selectedIndex === items.length);
            }
            // Scroll selected item into view
            if (selectedIndex >= 0 && selectedIndex < items.length) {
                items[selectedIndex].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
            } else if (footer && selectedIndex === items.length) {
                footer.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
            }
        }
        
        // Close search results when clicking outside
        document.addEventListener('click', function(e) {
            if (!navSearchForm.contains(e.target)) {
                searchResults.classList.remove('active');
                selectedIndex = -1;
            }
        });
        
        async function performSearch(query) {
            console.log('performSearch called with:', query);
            
            if (!query || query.trim().length === 0) {
                console.log('Empty query, hiding results');
                searchResults.classList.remove('active');
                searchResults.innerHTML = '';
                return;
            }
            
            const searchQuery = query.trim();
            console.log('Showing loading state');
            searchResults.innerHTML = '<div class="search-results-loading"><i class="fas fa-spinner fa-spin"></i> Searching...</div>';
            searchResults.classList.add('active');
            
            try {
                // Use the correct API endpoint
                const searchUrl = `${API_BASE}/api/products?search=${encodeURIComponent(searchQuery)}&limit=8`;
                console.log('Fetching from URL:', searchUrl);
                console.log('API_BASE:', API_BASE);
                console.log('Search query:', searchQuery);
                
                const response = await fetch(searchUrl, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    mode: 'cors'
                });
                
                console.log('Search response status:', response.status);
                console.log('Response headers:', response.headers);
                
                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('Search error response:', errorText);
                    console.error('Error status:', response.status, response.statusText);
                    throw new Error(`Search failed: ${response.status} ${response.statusText}`);
                }
                
                const data = await response.json();
                console.log('Search results data:', data);
                console.log('Products found:', data.items ? data.items.length : 0);
                console.log('Total results:', data.total);
                
                const products = data.items || [];
                const totalResults = data.total || 0;
                currentResults = products; // Store for keyboard navigation
                
                if (products.length === 0) {
                    searchResults.innerHTML = `
                        <div class="search-results-empty">
                            <i class="fas fa-search" style="font-size: 2rem; margin-bottom: 10px; opacity: 0.5;"></i>
                            <p>No products found for "${searchQuery}"</p>
                            <p style="font-size: 12px; margin-top: 5px;">Try different keywords or browse all products</p>
                        </div>
                    `;
                    return;
                }
                
                function resolveImageUrl(imageUrl) {
                    if (!imageUrl) return 'images/prod1.jpg';
                    if (/^https?:\/\//i.test(imageUrl)) return imageUrl;
                    return `${API_BASE}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
                }
                
                // Show results header
                let resultsHTML = `
                    <div class="search-results-header">
                        <span class="search-results-count">Found ${totalResults} ${totalResults === 1 ? 'product' : 'products'}</span>
                    </div>
                `;
                
                // Add product results
                resultsHTML += products.map(product => {
                    const imageUrl = resolveImageUrl(product.image_url);
                    const price = `₹${Number(product.price).toLocaleString('en-IN')}`;
                    const mrp = product.mrp && Number(product.mrp) > Number(product.price) 
                        ? `₹${Number(product.mrp).toLocaleString('en-IN')}` 
                        : null;
                    const discount = mrp 
                        ? Math.round((1 - Number(product.price) / Number(product.mrp)) * 100) 
                        : null;
                    
                    const isFeatured = product.is_featured === true || product.is_featured === 1 || product.is_featured === '1';
                    
                    // Truncate description to show only first 80 characters
                    const description = product.description ? 
                        (product.description.length > 80 ? product.description.substring(0, 80) + '...' : product.description) : 
                        '';
                    const titleTruncated = product.title && product.title.length > 45 ? 
                        product.title.substring(0, 45) + '...' : 
                        (product.title || '');
                    
                    return `
                        <div class="search-results-item" onclick="window.location.href='product-detail.html?id=${product.id}'">
                            <div class="search-item-image">
                                <img src="${imageUrl}" alt="${product.title || ''}" onerror="this.src='images/prod1.jpg'">
                            </div>
                            <div class="search-results-item-info">
                                <h4 class="search-item-title">${titleTruncated}</h4>
                                ${description ? `<p class="search-item-description">${description}</p>` : ''}
                            </div>
                            <div class="search-results-item-price-wrapper">
                                ${mrp ? `<span class="search-item-mrp">${mrp}</span>` : ''}
                                <div class="search-results-item-price">${price}</div>
                            </div>
                        </div>
                    `;
                }).join('');
                
                // Add "View all results" link if there are more results
                if (totalResults > products.length) {
                    resultsHTML += `
                        <div class="search-results-footer" onclick="window.location.href='product.html?search=${encodeURIComponent(query)}'">
                            <span>View all ${totalResults} results</span>
                            <i class="fas fa-arrow-right"></i>
                        </div>
                    `;
                }
                
                searchResults.innerHTML = resultsHTML;
                
            } catch (error) {
                console.error('Search error:', error);
                searchResults.innerHTML = `
                    <div class="search-results-empty">
                        <i class="fas fa-exclamation-triangle" style="font-size: 2rem; margin-bottom: 10px; opacity: 0.5; color: #ff5e00;"></i>
                        <p>Search failed: ${error.message || 'Unknown error'}</p>
                        <p style="font-size: 12px; margin-top: 5px;">Please check your connection and try again</p>
                    </div>
                `;
            }
        }
    }
    
    console.log('🏍️ DriveTribe Tyres - Website Initialized Successfully!');
});


// ========== Brand/Vehicle Model Selection ==========
const brandSelect = document.querySelector('select[class="form-select"]:first-of-type');
const modelSelect = document.querySelector('select[class="form-select"]:nth-of-type(2)');

const vehicleModels = {
    'Honda': ['CBR 1000RR', 'CBR 600RR', 'CB300R', 'Africa Twin', 'Goldwing', 'CB500F', 'CB650R'],
    'Yamaha': ['YZF-R1', 'YZF-R6', 'MT-09', 'MT-07', 'FZ-09', 'FJR1300', 'Tenere 700'],
    'Kawasaki': ['Ninja ZX-10R', 'Ninja ZX-6R', 'Ninja 650', 'Z900', 'Z650', 'Versys 650', 'Vulcan S'],
    'Suzuki': ['GSX-R1000', 'GSX-R750', 'GSX-S750', 'V-Strom 650', 'Hayabusa', 'Boulevard M109R'],
    'BMW': ['S1000RR', 'R1250GS', 'F850GS', 'R NineT', 'K1600GT', 'G310R', 'F900R'],
    'Ducati': ['Panigale V4', 'Panigale V2', 'Monster', 'Multistrada', 'Scrambler', 'Diavel'],
    'KTM': ['1290 Super Duke R', 'RC 390', 'Duke 390', 'Adventure 1290', '890 Duke', 'RC 200'],
    'Royal Enfield': ['Classic 350', 'Interceptor 650', 'Continental GT 650', 'Himalayan', 'Meteor 350'],
    'Harley Davidson': ['Street Glide', 'Road King', 'Iron 883', 'Fat Boy', 'Street Bob', 'Pan America'],
    'Triumph': ['Street Triple', 'Speed Triple', 'Bonneville T120', 'Tiger 900', 'Rocket 3']
};

if (brandSelect) {
    brandSelect.addEventListener('change', (e) => {
        const selectedBrand = e.target.value;
        
        // Clear model select
        modelSelect.innerHTML = '<option>Select Model</option>';
        
        if (selectedBrand && vehicleModels[selectedBrand]) {
            vehicleModels[selectedBrand].forEach(model => {
                const option = document.createElement('option');
                option.value = model;
                option.textContent = model;
                modelSelect.appendChild(option);
            });
            
            // Enable model select
            modelSelect.disabled = false;
        } else {
            modelSelect.disabled = true;
        }
    });
}

// ========== Search Form Validation ==========
const searchBtns = document.querySelectorAll('.btn-search');

searchBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        
        const form = btn.closest('.search-form');
        const selects = form.querySelectorAll('select');
        let isValid = true;
        
        selects.forEach(select => {
            if (select.value === select.options[0].value) {
                isValid = false;
                // Shake animation for invalid fields
                select.style.animation = 'shake 0.5s';
                select.style.borderColor = 'red';
                setTimeout(() => {
                    select.style.animation = '';
                    select.style.borderColor = '';
                }, 2000);
            }
        });
        
        if (isValid) {
            // Show loading state
            const originalText = btn.innerHTML;
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Searching...';
            btn.disabled = true;
            
            // Simulate search
            setTimeout(() => {
                btn.innerHTML = originalText;
                btn.disabled = false;
                showNotification('Search results found! Showing matching tyres...', 'success');
                
                // Scroll to products section
                const productsSection = document.querySelector('.featured-products');
                if (productsSection) {
                    const offset = 80;
                    const targetPosition = productsSection.getBoundingClientRect().top + window.pageYOffset - offset;
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            }, 1500);
        } else {
            showNotification('Please fill all fields to search', 'error');
        }
    });
});
