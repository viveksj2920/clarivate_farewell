document.addEventListener('DOMContentLoaded', () => {

    // --- 0. Snowfall Effect ---
    const canvas = document.getElementById('snowCanvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let width = window.innerWidth;
        let height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;

        const maxSnowflakes = 100;
        const snowflakes = [];

        for (let i = 0; i < maxSnowflakes; i++) {
            snowflakes.push({
                x: Math.random() * width,
                y: Math.random() * height,
                r: Math.random() * 3 + 1, // radius
                d: Math.random() * maxSnowflakes // density
            });
        }

        function drawSnowflakes() {
            ctx.clearRect(0, 0, width, height);
            ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
            ctx.beginPath();
            for (let i = 0; i < maxSnowflakes; i++) {
                const f = snowflakes[i];
                ctx.moveTo(f.x, f.y);
                ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2, true);
            }
            ctx.fill();
            moveSnowflakes();
        }

        let angle = 0;
        function moveSnowflakes() {
            angle += 0.01;
            for (let i = 0; i < maxSnowflakes; i++) {
                const f = snowflakes[i];
                // Update Y and X
                f.y += Math.pow(f.d, 2) + 1;
                f.x += Math.sin(angle) * 2;

                // Loop if snow goes off screen
                if (f.y > height) {
                    snowflakes[i] = { x: Math.random() * width, y: 0, r: f.r, d: f.d };
                }
                // Optional: loop width wrap
                if (f.x > width + 5 || f.x < -5) {
                    if (f.x > width + 5) f.x = -5;
                    else f.x = width;
                }
            }
        }

        function animateSnow() {
            drawSnowflakes();
            requestAnimationFrame(animateSnow);
        }

        animateSnow();

        // Handle resize
        window.addEventListener('resize', () => {
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width;
            canvas.height = height;
        });
    }

    // --- 1. Cursor Follower (Spotlight) ---
    const cursorGlow = document.createElement('div');
    cursorGlow.classList.add('cursor-glow');
    document.body.appendChild(cursorGlow);

    document.addEventListener('mousemove', (e) => {
        cursorGlow.style.left = e.clientX + 'px';
        cursorGlow.style.top = e.clientY + 'px';
    });

    // --- 2. Typing Animation ---
    const heroTitle = document.querySelector('.hero h1');
    if (heroTitle) {
        // Backup original text
        const fullText = "So Long, Clarivate"; // Or grab from innerText but structure is complex with span
        // We'll reconstruct it to keep the span logic simple
        heroTitle.innerHTML = '<span class="typed-text"></span><span class="typing-cursor">&nbsp;</span>';

        const typedTextSpan = heroTitle.querySelector('.typed-text');
        const textToType = "So Long, Clarivate";
        let charIndex = 0;

        function type() {
            if (charIndex < textToType.length) {
                // Check if we need to wrap "Clarivate" in the highlight span
                if (textToType.substring(charIndex).startsWith("Clarivate")) {
                    const span = document.createElement('span');
                    span.classList.add('highlight');
                    span.textContent = "Clarivate";
                    typedTextSpan.appendChild(span);
                    charIndex += "Clarivate".length;
                } else {
                    const charNode = document.createTextNode(textToType.charAt(charIndex));
                    typedTextSpan.appendChild(charNode);
                    charIndex++;
                }
                setTimeout(type, 100);
            } else {
                // Remove cursor after a while
                setTimeout(() => {
                    document.querySelector('.typing-cursor').style.display = 'none';
                }, 2000);
            }
        }

        // Start typing after a small delay
        setTimeout(type, 500);
    }


    // --- 3. Intersection Observer for Scroll Animations ---
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Reset transform for tilt to work cleanly after fade-in
                // entry.target.style.transform = 'none'; 
                // Actually, let's keep the fade-in transform logic in CSS @keyframes or transition

                const delay = entry.target.getAttribute('data-delay');
                if (delay) {
                    entry.target.style.transitionDelay = `${delay}ms`;
                }
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
        observer.observe(card);

        // --- 4. 3D Tilt Effect on Cards ---
        card.addEventListener('mousemove', (e) => {
            // Get card dimensions and position
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left; // x position within the element
            const y = e.clientY - rect.top;  // y position within the element

            // Calculate center
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            // Calculate tilt degrees (max 15deg)
            const rotateX = ((y - centerY) / centerY) * -10; // Invert axis for natural feel
            const rotateY = ((x - centerX) / centerX) * 10;

            // Apply transform
            // We use 'visible' class transform as base, which is usually translate(0)
            // But to avoid conflict with fade-in, we just set the rotation directly
            // transition is set to 0.1s in CSS for smoothness
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.05)`;

            // Add gloss/sheen effect if desired
            // card.style.background = ...
        });

        card.addEventListener('mouseleave', () => {
            // Reset
            card.style.transform = `perspective(1000px) rotateX(0) rotateY(0) scale(1)`;
        });
    });

    // Fun Confetti/Particle on "Myself" card (Special Card)
    const myCard = document.querySelector('.special-card');
    if (myCard) {
        // Just extra bounce on click
        myCard.addEventListener('click', () => {
            myCard.animate([
                { transform: 'scale(1)' },
                { transform: 'scale(0.9)' },
                { transform: 'scale(1.1)' },
                { transform: 'scale(1)' }
            ], {
                duration: 300
            });
        });
    }

});
