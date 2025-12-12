
import React, { useEffect, useRef, useState } from 'react';

const Confetti: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isActive, setIsActive] = useState(false);
    const particlesRef = useRef<any[]>([]);
    
    useEffect(() => {
        const handleTrigger = () => {
            setIsActive(true);
            initParticles();
            setTimeout(() => setIsActive(false), 3000);
        };
        
        window.addEventListener('triggerConfetti', handleTrigger);
        return () => window.removeEventListener('triggerConfetti', handleTrigger);
    }, []);

    const initParticles = () => {
        const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];
        particlesRef.current = [];
        for (let i = 0; i < 150; i++) {
            particlesRef.current.push({
                x: window.innerWidth / 2,
                y: window.innerHeight / 2,
                vx: (Math.random() - 0.5) * 15,
                vy: (Math.random() - 0.5) * 15,
                size: Math.random() * 8 + 2,
                color: colors[Math.floor(Math.random() * colors.length)],
                life: 100
            });
        }
        requestAnimationFrame(animate);
    };

    const animate = () => {
        if (!isActive || !canvasRef.current) return;
        const ctx = canvasRef.current.getContext('2d');
        if (!ctx) return;

        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        
        let activeCount = 0;
        particlesRef.current.forEach((p) => {
            if (p.life > 0) {
                p.x += p.vx;
                p.y += p.vy;
                p.vy += 0.2; // Gravity
                p.life -= 1;
                
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
                activeCount++;
            }
        });

        if (activeCount > 0) {
            requestAnimationFrame(animate);
        }
    };

    if (!isActive) return null;

    return (
        <canvas 
            ref={canvasRef}
            width={window.innerWidth}
            height={window.innerHeight}
            className="fixed inset-0 pointer-events-none z-[100]"
        />
    );
};

export default Confetti;
