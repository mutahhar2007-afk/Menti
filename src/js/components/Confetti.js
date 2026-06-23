export const fireConfetti = () => {
    const container = document.getElementById('confetti-container');
    if (!container) return;

    const confetti = [];
    const colors = ['#FF6B9D', '#7C6CFF', '#40A86B', '#FFB84D'];
    const emojis = ['🎉', '⭐', '🎊', '🔥', '💪', '✨'];

    for (let i = 0; i < 50; i++) {
        const emoji = emojis[Math.floor(Math.random() * emojis.length)];
        const el = document.createElement('div');
        el.textContent = emoji;
        el.style.position = 'fixed';
        el.style.left = Math.random() * window.innerWidth + 'px';
        el.style.top = '-20px';
        el.style.fontSize = '2rem';
        el.style.pointerEvents = 'none';
        el.style.zIndex = '9999';
        el.style.opacity = '1';
        container.appendChild(el);

        const vx = (Math.random() - 0.5) * 8;
        const vy = Math.random() * 5 + 3;
        let x = parseFloat(el.style.left);
        let y = 0;

        const animate = () => {
            y += vy;
            x += vx;
            el.style.top = y + 'px';
            el.style.left = x + 'px';
            el.style.opacity = Math.max(0, 1 - y / window.innerHeight);

            if (y < window.innerHeight) {
                requestAnimationFrame(animate);
            } else {
                el.remove();
            }
        };

        animate();
    }
};
