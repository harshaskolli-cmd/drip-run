import React, { useEffect, useState } from 'react';
import { useSpring } from 'framer-motion';

interface OdometerProps {
  value: number;
  prefix?: string;
  suffix?: string;
  format?: 'inr' | 'int';
  className?: string;
}

export const Odometer: React.FC<OdometerProps> = ({
  value,
  prefix = '',
  suffix = '',
  format = 'int',
  className = '',
}) => {
  const spring = useSpring(value, { stiffness: 120, damping: 20, mass: 0.7 });
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    spring.set(value);
  }, [value, spring]);

  useEffect(() => {
    const unsub = spring.on('change', (latest) => {
      setDisplay(Math.round(latest));
    });
    return () => unsub();
  }, [spring]);

  const formatted =
    format === 'inr' ? display.toLocaleString('en-IN') : String(display);

  return (
    <span className={`font-mono-num inline-block ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};
