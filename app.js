// Animation Config
const frameCount = 238;
const images = [];
const canvas = document.getElementById('scroll-canvas');
const context = canvas.getContext('2d');

// Load indicator elements
const loader = document.getElementById('loader');
const loaderBar = document.getElementById('loader-bar');
const loaderText = document.getElementById('loader-text');
const heroText = document.getElementById('scroll-hero-text');

// Physics / Smooth scroll variables
let currentFrame = 1;
let targetFrame = 1;
const ease = 0.12; // Lower = smoother interpolation, higher = faster response

// Create paths for all frames
const currentFramePath = index => `assets/frames/ezgif-frame-${String(index).padStart(3, '0')}.jpg`;

// Preload Images
let loadedImagesCount = 0;

function preloadImages() {
    return new Promise((resolve) => {
        for (let i = 1; i <= frameCount; i++) {
            const img = new Image();
            img.src = currentFramePath(i);
            img.onload = () => {
                loadedImagesCount++;
                const percent = Math.floor((loadedImagesCount / frameCount) * 100);
                loaderBar.style.width = `${percent}%`;
                loaderText.textContent = `Loading Experience... ${percent}%`;

                if (loadedImagesCount === frameCount) {
                    // Slight delay for visual perfection before fading out loader
                    setTimeout(() => {
                        loader.style.opacity = 0;
                        loader.style.visibility = 'hidden';
                        resolve();
                    }, 500);
                }
            };
            img.onerror = () => {
                // Handle occasional asset load failure to prevent infinite loading
                loadedImagesCount++;
                if (loadedImagesCount === frameCount) {
                    loader.style.opacity = 0;
                    loader.style.visibility = 'hidden';
                    resolve();
                }
            };
            images.push(img);
        }
    });
}

// Canvas Sizing and Responsive Cover logic (background-size: cover)
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    // Draw current frame on resize to keep layout solid
    const activeFrame = Math.min(frameCount, Math.max(1, Math.round(currentFrame)));
    const img = images[activeFrame - 1];
    if (img && img.complete) {
        drawFrame(img);
    }
}

function drawFrame(img) {
    if (!img) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
    
    const imgRatio = img.width / img.height;
    const canvasRatio = canvas.width / canvas.height;
    
    let drawWidth, drawHeight, offsetX, offsetY;
    
    if (canvasRatio > imgRatio) {
        // Viewport is wider than the image aspect ratio
        drawWidth = canvas.width;
        drawHeight = canvas.width / imgRatio;
        offsetX = 0;
        offsetY = (canvas.height - drawHeight) / 2;
    } else {
        // Viewport is taller than the image aspect ratio
        drawHeight = canvas.height;
        drawWidth = canvas.height * imgRatio;
        offsetX = (canvas.width - drawWidth) / 2;
        offsetY = 0;
    }
    
    context.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
}

// Scroll Handling
window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    
    // Calculate scroll fraction strictly within the scroll container spacer region
    const scrollContainer = document.querySelector('.scroll-container');
    const containerHeight = scrollContainer ? scrollContainer.offsetHeight : window.innerHeight * 5;
    // Complete the animation 1.5 viewports before the scroll spacer container ends to allow a beautiful "scroll hold"
    const animationMaxScroll = Math.max(1, containerHeight - window.innerHeight * 1.5);
    const scrollFraction = Math.min(1, Math.max(0, scrollTop / animationMaxScroll));
    
    // Update target frame based on scroll fraction
    targetFrame = Math.min(frameCount, Math.max(1, Math.ceil(scrollFraction * frameCount)));
    
    // Fade out custom headings when scrolled past 30% of the animation section
    if (heroText) {
        const opacity = Math.max(0, 1 - (scrollFraction / 0.3));
        heroText.style.opacity = opacity;
        heroText.style.visibility = opacity === 0 ? 'hidden' : 'visible';
    }
});

// Lerped Animation Loop (Creates Apple-like hyper smooth scrolling experience)
function updateAnimation() {
    // Math lerp: current = current + (target - current) * ease
    const diff = targetFrame - currentFrame;
    
    if (Math.abs(diff) > 0.01) {
        currentFrame += diff * ease;
        
        const frameIndex = Math.min(frameCount, Math.max(1, Math.round(currentFrame)));
        const img = images[frameIndex - 1];
        if (img && img.complete) {
            drawFrame(img);
        }
    }
    
    requestAnimationFrame(updateAnimation);
}

// Setup App
async function init() {
    // 1. Preload assets
    await preloadImages();
    
    // 2. Setup canvas sizing
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    
    // 3. Initial draw (first frame)
    drawFrame(images[0]);
    
    // 4. Start smooth render loop
    requestAnimationFrame(updateAnimation);
}

// Initialize on page load
window.addEventListener('DOMContentLoaded', init);

// Header Scroll Transition Logic
const header = document.getElementById('main-header');
window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    if (header) {
        if (scrollTop > 50) {
            header.classList.remove('py-4');
            header.classList.add('py-3', 'shadow-sm');
        } else {
            header.classList.remove('py-3', 'shadow-sm');
            header.classList.add('py-4');
        }
    }
});
