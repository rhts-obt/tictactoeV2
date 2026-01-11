/**
 * Snow Effect Generator
 * Creates falling snowflakes dynamically
 */
(function () {
    const snowContainer = document.getElementById('snowContainer');
    if (!snowContainer) return;

    const snowflakeChars = ['❄', '❅', '❆', '•', '◦'];
    const snowflakeCount = 50;

    function createSnowflake() {
        const snowflake = document.createElement('div');
        snowflake.className = 'snowflake';
        snowflake.textContent = snowflakeChars[Math.floor(Math.random() * snowflakeChars.length)];

        // Random properties
        const size = Math.random() * 1 + 0.5; // 0.5 to 1.5rem
        const left = Math.random() * 100;
        const duration = Math.random() * 5 + 5; // 5 to 10 seconds
        const delay = Math.random() * 5;
        const opacity = Math.random() * 0.5 + 0.3; // 0.3 to 0.8

        snowflake.style.cssText = `
            left: ${left}%;
            font-size: ${size}rem;
            animation-duration: ${duration}s;
            animation-delay: ${delay}s;
            opacity: ${opacity};
        `;

        snowContainer.appendChild(snowflake);
    }

    // Create initial snowflakes
    for (let i = 0; i < snowflakeCount; i++) {
        createSnowflake();
    }
})();
