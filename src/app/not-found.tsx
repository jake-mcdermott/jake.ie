'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

export default function NotFound() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);

useEffect(() => {
  const canvas = canvasRef.current;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const gridSize = 20;
  const tileCount = 20;
  let posX = 10;
  let posY = 10;
  let velX = 0;
  let velY = 0;
  let foodX = 15;
  let foodY = 15;
  let trail: { x: number; y: number }[] = [];
  let tail = 5;
  let speed = 100;
  let intervalId: NodeJS.Timeout;

const keyDown = (e: KeyboardEvent) => {
  const goingUp = velY === -1;
  const goingDown = velY === 1;
  const goingLeft = velX === -1;
  const goingRight = velX === 1;

  switch (e.key) {
    case 'ArrowLeft':
      if (!goingRight) {
        velX = -1;
        velY = 0;
      }
      break;
    case 'ArrowUp':
      if (!goingDown) {
        velX = 0;
        velY = -1;
      }
      break;
    case 'ArrowRight':
      if (!goingLeft) {
        velX = 1;
        velY = 0;
      }
      break;
    case 'ArrowDown':
      if (!goingUp) {
        velX = 0;
        velY = 1;
      }
      break;
  }
};

  const startLoop = () => {
    intervalId = setInterval(() => {
      posX += velX;
      posY += velY;

      if (posX < 0) posX = tileCount - 1;
      if (posX >= tileCount) posX = 0;
      if (posY < 0) posY = tileCount - 1;
      if (posY >= tileCount) posY = 0;

      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#0f0';
      for (let i = 0; i < trail.length; i++) {
        ctx.fillRect(trail[i].x * gridSize, trail[i].y * gridSize, gridSize - 2, gridSize - 2);
        if (trail[i].x === posX && trail[i].y === posY && tail > 5) {
          tail = 5;
          setScore(0);
          speed = 100; // reset speed
          clearInterval(intervalId);
          startLoop();
        }
      }

      trail.push({ x: posX, y: posY });
      while (trail.length > tail) trail.shift();

      if (foodX === posX && foodY === posY) {
        tail++;
        setScore(prev => prev + 1);

        // Increase speed every 2 growths
        if (tail % 2 === 0 && speed > 40) {
          speed -= 5;
          clearInterval(intervalId);
          startLoop();
        }

        foodX = Math.floor(Math.random() * tileCount);
        foodY = Math.floor(Math.random() * tileCount);
      }

      ctx.fillStyle = '#f00';
      ctx.fillRect(foodX * gridSize, foodY * gridSize, gridSize - 2, gridSize - 2);
    }, speed);
  };

  window.addEventListener('keydown', keyDown);
  startLoop();

  return () => {
    clearInterval(intervalId);
    window.removeEventListener('keydown', keyDown);
  };
}, []);


  return (
    <main className="bg-black text-white min-h-screen flex flex-col items-center justify-center px-6 text-center">
      <h1 className="text-6xl font-bold mb-4">404</h1>
      <p className="text-white/70 text-lg mb-4">
        Page doesn't exist, so one of us messed up...      
      </p>

      <Link
        href="/"
        className="bg-white text-black px-6 py-3 rounded-full font-medium hover:bg-gray-200 transition"
      >
        Go back home
      </Link>

      <p className="text-white/40 text-sm mt-8">
        Or stay and play a game of Jake the Snake. <br/>Although literally anything else is a better use of your time.
      </p>

      <div className="my-6">
        <p className="text-white/70 mb-2">Use arrow keys to play (sorry mobile users, working on it)</p>
        <p className="mb-4">Score: {score}</p>
        <canvas
          ref={canvasRef}
          width={400}
          height={400}
          className="border border-white"
        />
      </div>
    </main>
  );
}
