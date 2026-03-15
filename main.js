// Register GSAP Plugins
gsap.registerPlugin(ScrollTrigger);

// Hero Animations
document.addEventListener('DOMContentLoaded', () => {
    const tl = gsap.timeline();

    tl.from('.navbar', {
        y: -100,
        opacity: 0,
        duration: 1,
        ease: 'power4.out'
    })
    .from('.hero-title', {
        y: 50,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out'
    }, '-=0.4')
    .from('.hero-subtitle', {
        y: 30,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out'
    }, '-=0.4')
    .from('.hero-actions', {
        y: 20,
        opacity: 0,
        duration: 0.6,
        ease: 'power3.out'
    }, '-=0.4')
    .from('.hero-visual', {
        scale: 0.8,
        opacity: 0,
        duration: 1,
        ease: 'back.out(1.7)'
    }, '-=0.6');

    // Stats Counter Animation
    const stats = document.querySelectorAll('.stat-value');
    stats.forEach(stat => {
        const target = parseInt(stat.getAttribute('data-target'));
        gsap.to(stat, {
            innerText: target,
            duration: 2,
            snap: { innerText: 1 },
            scrollTrigger: {
                trigger: stat,
                start: 'top 80%',
            }
        });
    });
});

// File Upload Trigger
const uploadArea = document.getElementById('uploadArea');
const photoInput = document.getElementById('photoInput');

if (uploadArea && photoInput) {
    uploadArea.addEventListener('click', () => photoInput.click());
    
    photoInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            const fileName = e.target.files[0].name;
            uploadArea.querySelector('p').innerText = `Selected: ${fileName}`;
            uploadArea.style.borderColor = 'var(--primary)';
        }
    });
}

// Form Submission (Connected to Backend)
const issueForm = document.getElementById('issueForm');
if (issueForm) {
    issueForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = issueForm.querySelector('button');
        const originalText = btn.innerText;
        
        btn.innerText = 'Submitting...';
        btn.disabled = true;

        try {
            // Create FormData object directly from the form
            // This automatically grabs the file input and all named fields
            const formData = new FormData(issueForm);
            
            // To ensure the file is appended with the correct field name 'photo' matching Multer
            const photoFile = document.getElementById('photoInput').files[0];
            if (photoFile) {
                 formData.set('photo', photoFile); // Overwrite if it grabbed it weirdly
            }

            const response = await fetch('http://localhost:3000/api/reports', {
                method: 'POST',
                body: formData // Note: When using FormData, fetch automatically sets the correct Content-Type (multipart/form-data) with the boundary
            });

            if (!response.ok) {
                throw new Error('Server responded with an error');
            }

            const result = await response.json();
            console.log(result);

            btn.innerText = 'Report Submitted Successfully!';
            btn.style.backgroundColor = '#059669';
            issueForm.reset();
            
            // Reset UI
            setTimeout(() => {
                btn.innerText = originalText;
                btn.disabled = false;
                btn.style.backgroundColor = '';
                uploadArea.querySelector('p').innerText = 'Click or drag to upload a photo';
                uploadArea.style.borderColor = 'var(--glass-border)';
            }, 3000);

        } catch (error) {
            console.error('Error submitting form:', error);
            btn.innerText = 'Submission Failed. Try Again.';
            btn.style.backgroundColor = '#ef4444'; // Red for error
            
             setTimeout(() => {
                btn.innerText = originalText;
                btn.disabled = false;
                btn.style.backgroundColor = '';
            }, 3000);
        }
    });
}

// Smooth scroll implementation enhancement
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            window.scrollTo({
                top: target.offsetTop - 80,
                behavior: 'smooth'
            });
        }
    });
});
