// Data Storage (In-memory)
let applications = [];
let members = [];

let isAdminLoggedIn = false;
const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = 'sana2025';

// Slideshow functionality
let slideIndex = 0;
const slides = document.querySelectorAll('.slide');

function showSlides() {
    slides.forEach(slide => slide.classList.remove('active'));
    slideIndex++;
    if (slideIndex > slides.length) {
        slideIndex = 1;
    }
    slides[slideIndex - 1].classList.add('active');
    setTimeout(showSlides, 4000); // Change image every 4 seconds
}

// Initialize slideshow
if (slides.length > 0) {
    showSlides();
}

// Smooth scrolling for navigation
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        if (targetId !== '#') {
            const target = document.querySelector(targetId);
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
                // Close mobile menu if open
                navLinks.classList.remove('active');
            }
        }
    });
});

// Mobile menu toggle
const hamburger = document.querySelector('.hamburger');
const navLinks = document.querySelector('.nav-links');

hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('active');
});

// Active nav link on scroll
window.addEventListener('scroll', () => {
    let current = '';
    const sections = document.querySelectorAll('section');
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (scrollY >= (sectionTop - 100)) {
            current = section.getAttribute('id');
        }
    });

    document.querySelectorAll('.nav-links a').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
});

// Admission Form Submission
const admissionForm = document.getElementById('admissionForm');
admissionForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const formData = {
        id: Date.now(),
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        age: document.getElementById('age').value,
        experience: document.getElementById('experience').value,
        message: document.getElementById('message').value,
        status: 'pending'
    };

    applications.push(formData);
    
    // Show success message
    alert('Thank you for your application! We will review it shortly.');
    admissionForm.reset();
    
    // Update admin panel if logged in
    if (isAdminLoggedIn) {
        displayApplications();
    }
});

// Display Members
function displayMembers() {
    const membersList = document.getElementById('membersList');
    if (!membersList) return;
    
    membersList.innerHTML = '';
    
    if (members.length === 0) {
        membersList.innerHTML = '<p style="text-align: center; color: var(--accent-color); grid-column: 1/-1;">No members yet.</p>';
        return;
    }
    
    members.forEach(member => {
        const memberCard = document.createElement('div');
        memberCard.className = 'member-card';
        memberCard.innerHTML = `
            <h3>${member.name}</h3>
            <span class="member-badge">${member.level}</span>
            <p>Member since: ${new Date(member.joinDate).toLocaleDateString()}</p>
        `;
        membersList.appendChild(memberCard);
    });
}

// Admin Modal
const adminBtn = document.getElementById('adminBtn');
const adminModal = document.getElementById('adminModal');
const closeModal = document.querySelector('.close');
const adminLoginForm = document.getElementById('adminLoginForm');
const adminPanel = document.getElementById('adminPanel');
const logoutBtn = document.getElementById('logoutBtn');

adminBtn.addEventListener('click', (e) => {
    e.preventDefault();
    if (isAdminLoggedIn) {
        showAdminPanel();
    } else {
        adminModal.style.display = 'block';
    }
});

closeModal.addEventListener('click', () => {
    adminModal.style.display = 'none';
});

window.addEventListener('click', (e) => {
    if (e.target === adminModal) {
        adminModal.style.display = 'none';
    }
});

// Admin Login
adminLoginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const username = document.getElementById('adminUsername').value;
    const password = document.getElementById('adminPassword').value;
    
    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        isAdminLoggedIn = true;
        adminModal.style.display = 'none';
        showAdminPanel();
        alert('Login successful!');
    } else {
        alert('Invalid credentials! Please try again.');
    }
});

// Show Admin Panel
function showAdminPanel() {
    adminPanel.style.display = 'block';
    document.body.style.overflow = 'hidden';
    displayApplications();
    displayAdminMembers();
}

// Logout
logoutBtn.addEventListener('click', () => {
    isAdminLoggedIn = false;
    adminPanel.style.display = 'none';
    document.body.style.overflow = 'auto';
    document.getElementById('adminUsername').value = '';
    document.getElementById('adminPassword').value = '';
});

// Display Applications in Admin Panel
function displayApplications() {
    const applicationsList = document.getElementById('applicationslist');
    if (!applicationsList) return;
    
    applicationsList.innerHTML = '';
    
    const pendingApplications = applications.filter(app => app.status === 'pending');
    
    if (pendingApplications.length === 0) {
        applicationsList.innerHTML = '<p style="text-align: center; color: var(--accent-color);">No pending applications.</p>';
        return;
    }
    
    pendingApplications.forEach(app => {
        const appItem = document.createElement('div');
        appItem.className = 'application-item';
        appItem.innerHTML = `
            <h4>${app.name}</h4>
            <p><strong>Email:</strong> ${app.email}</p>
            <p><strong>Phone:</strong> ${app.phone}</p>
            <p><strong>Age:</strong> ${app.age}</p>
            <p><strong>Experience:</strong> ${app.experience}</p>
            <p><strong>Message:</strong> ${app.message}</p>
            <div class="btn-group">
                <button class="approve-btn" onclick="approveApplication(${app.id})">Approve</button>
                <button class="reject-btn" onclick="rejectApplication(${app.id})">Reject</button>
            </div>
        `;
        applicationsList.appendChild(appItem);
    });
}

// Display Members in Admin Panel
function displayAdminMembers() {
    const adminMembersList = document.getElementById('adminMembersList');
    if (!adminMembersList) return;
    
    adminMembersList.innerHTML = '';
    
    if (members.length === 0) {
        adminMembersList.innerHTML = '<p style="text-align: center; color: var(--accent-color);">No members yet.</p>';
        return;
    }
    
    members.forEach(member => {
        const memberItem = document.createElement('div');
        memberItem.className = 'admin-member-item';
        memberItem.innerHTML = `
            <h4>${member.name}</h4>
            <p><strong>Level:</strong> ${member.level}</p>
            <p><strong>Join Date:</strong> ${new Date(member.joinDate).toLocaleDateString()}</p>
            <div class="btn-group">
                <button class="remove-btn" onclick="removeMember(${member.id})">Remove</button>
            </div>
        `;
        adminMembersList.appendChild(memberItem);
    });
}

// Approve Application
function approveApplication(id) {
    const application = applications.find(app => app.id === id);
    if (application) {
        const newMember = {
            id: Date.now(),
            name: application.name,
            level: application.experience.charAt(0).toUpperCase() + application.experience.slice(1),
            joinDate: new Date().toISOString()
        };
        members.push(newMember);
        application.status = 'approved';
        
        displayApplications();
        displayAdminMembers();
        displayMembers();
        
        alert(`${application.name} has been approved and added to members!`);
    }
}

// Reject Application
function rejectApplication(id) {
    const application = applications.find(app => app.id === id);
    if (application) {
        application.status = 'rejected';
        displayApplications();
        alert(`Application from ${application.name} has been rejected.`);
    }
}

// Remove Member
function removeMember(id) {
    if (confirm('Are you sure you want to remove this member?')) {
        members = members.filter(member => member.id !== id);
        displayAdminMembers();
        displayMembers();
        alert('Member has been removed successfully.');
    }
}

// Initialize displays
displayMembers();

// Gallery functionality
const galleryItems = document.querySelectorAll('.gallery-item');
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCaption = document.querySelector('.lightbox-caption');
const lightboxClose = document.querySelector('.lightbox-close');
const lightboxPrev = document.querySelector('.lightbox-prev');
const lightboxNext = document.querySelector('.lightbox-next');
let currentImageIndex = 0;
let visibleImages = [];

// Update visible images array
function updateVisibleImages() {
    visibleImages = Array.from(document.querySelectorAll('.gallery-item:not([style*="display: none"])'));
}

// Open lightbox
galleryItems.forEach((item, index) => {
    item.addEventListener('click', () => {
        updateVisibleImages();
        currentImageIndex = visibleImages.indexOf(item);
        openLightbox(item);
    });
});

function openLightbox(item) {
    const img = item.querySelector('img');
    const overlay = item.querySelector('.gallery-overlay');
    
    lightbox.style.display = 'block';
    lightboxImg.src = img.src;
    lightboxCaption.innerHTML = `<strong>${overlay.querySelector('h3').textContent}</strong><br>${overlay.querySelector('p').textContent}`;
    document.body.style.overflow = 'hidden';
}

// Close lightbox
lightboxClose.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) {
        closeLightbox();
    }
});

function closeLightbox() {
    lightbox.style.display = 'none';
    document.body.style.overflow = 'auto';
}

// Navigate lightbox
lightboxPrev.addEventListener('click', (e) => {
    e.stopPropagation();
    currentImageIndex = (currentImageIndex - 1 + visibleImages.length) % visibleImages.length;
    openLightbox(visibleImages[currentImageIndex]);
});

lightboxNext.addEventListener('click', (e) => {
    e.stopPropagation();
    currentImageIndex = (currentImageIndex + 1) % visibleImages.length;
    openLightbox(visibleImages[currentImageIndex]);
});

// Keyboard navigation for lightbox
document.addEventListener('keydown', (e) => {
    if (lightbox.style.display === 'block') {
        if (e.key === 'Escape') {
            closeLightbox();
        } else if (e.key === 'ArrowLeft') {
            lightboxPrev.click();
        } else if (e.key === 'ArrowRight') {
            lightboxNext.click();
        }
    }
});

// Gallery filter functionality
const filterBtns = document.querySelectorAll('.filter-btn');
const galleryItemsArray = Array.from(galleryItems);

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Remove active class from all buttons
        filterBtns.forEach(b => b.classList.remove('active'));
        // Add active class to clicked button
        btn.classList.add('active');
        
        const filterValue = btn.getAttribute('data-filter');
        
        galleryItemsArray.forEach(item => {
            if (filterValue === 'all' || item.getAttribute('data-category') === filterValue) {
                item.style.display = 'block';
                setTimeout(() => {
                    item.style.opacity = '1';
                    item.style.transform = 'scale(1)';
                }, 10);
            } else {
                item.style.opacity = '0';
                item.style.transform = 'scale(0.8)';
                setTimeout(() => {
                    item.style.display = 'none';
                }, 400);
            }
        });
        
        updateVisibleImages();
    });
});

// Initialize visible images
updateVisibleImages();

// Scroll reveal animation
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

document.querySelectorAll('section').forEach(section => {
    section.style.opacity = '0';
    section.style.transform = 'translateY(30px)';
    section.style.transition = 'all 0.8s ease';
    observer.observe(section);
});

// Parallax effect for hero
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const hero = document.querySelector('.hero');
    if (hero) {
        hero.style.transform = `translateY(${scrolled * 0.5}px)`;
    }
});