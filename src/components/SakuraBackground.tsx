import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

const PETAL_COUNT = 20;

interface Petal {
  id: number;
  x: number;
  delay: number;
  duration: number;
  size: number;
  rotation: number;
}

export const SakuraBackground: React.FC = () => {
  const [petals, setPetals] = useState<Petal[]>([]);

  useEffect(() => {
    const newPetals = Array.from({ length: PETAL_COUNT }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      delay: Math.random() * 10,
      duration: 10 + Math.random() * 20,
      size: 10 + Math.random() * 15,
      rotation: Math.random() * 360,
    }));
    setPetals(newPetals);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      <AnimatePresence>
        {petals.map((petal) => (
          <motion.div
            key={petal.id}
            initial={{ 
              top: -20, 
              left: `${petal.x}%`, 
              opacity: 0,
              rotate: petal.rotation 
            }}
            animate={{ 
              top: '110%', 
              left: `${petal.x + (Math.random() * 20 - 10)}%`,
              opacity: [0, 0.8, 0.8, 0],
              rotate: petal.rotation + 720
            }}
            transition={{ 
              duration: petal.duration, 
              repeat: Infinity, 
              delay: petal.delay,
              ease: "linear"
            }}
            style={{
              width: petal.size,
              height: petal.size * 0.8,
              background: 'radial-gradient(circle, #ffd1dc 0%, #ffb7c5 100%)',
              borderRadius: '50% 0 50% 50%',
              position: 'absolute',
              filter: 'blur(1px)',
            }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
};
