
"use client";

import React, { useEffect, useState } from 'react';

const createConfettiPiece = (id: number, containerWidth: number, containerHeight: number) => {
    const colors = ['#5e60ce', '#01a0f5', '#f5c501'];
    return {
        id,
        color: colors[Math.floor(Math.random() * colors.length)],
        left: Math.random() * containerWidth,
        top: Math.random() * -containerHeight,
        size: Math.random() * 8 + 4,
        rotation: Math.random() * 360,
        animationDuration: Math.random() * 2 + 3, // 3 to 5 seconds
    };
};

export const Confetti = () => {
    const [pieces, setPieces] = useState<any[]>([]);

    useEffect(() => {
        const containerWidth = window.innerWidth;
        const containerHeight = window.innerHeight;
        const newPieces = Array.from({ length: 150 }, (_, i) =>
            createConfettiPiece(i, containerWidth, containerHeight)
        );
        setPieces(newPieces);
    }, []);

    return (
        <div
            className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
            aria-hidden="true"
        >
            {pieces.map((piece) => (
                <div
                    key={piece.id}
                    className="absolute animate-fall rounded-full"
                    style={{
                        left: `${piece.left}px`,
                        top: `${piece.top}px`,
                        width: `${piece.size}px`,
                        height: `${piece.size}px`,
                        backgroundColor: piece.color,
                        transform: `rotate(${piece.rotation}deg)`,
                        animationDuration: `${piece.animationDuration}s`,
                        animationName: `fall, sideways${Math.random() > 0.5 ? '1' : '2'}`,
                        animationTimingFunction: 'linear',
                        animationIterationCount: 'infinite',
                    }}
                />
            ))}
            <style jsx global>{`
                @keyframes fall {
                    to {
                        transform: translateY(${typeof window !== 'undefined' ? window.innerHeight + 100 : 1000}px);
                    }
                }
                @keyframes sideways1 {
                    0%, 100% { transform: translateX(0); }
                    50% { transform: translateX(40px); }
                }
                @keyframes sideways2 {
                    0%, 100% { transform: translateX(0); }
                    50% { transform: translateX(-40px); }
                }
            `}</style>
        </div>
    );
};
