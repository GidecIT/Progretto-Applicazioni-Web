import { useEffect, useRef } from 'react';
import lottie from 'lottie-web';
import explosionBurst from '../assets/animations/explosion.json';
import './LottieEffect.css';

function ShipExplosionEffect({ scale = 2.2, offsetY = 0, onComplete }) {
  const containerRef = useRef(null);
//fix per farla rimanere anche se clicchi altra cella
  useEffect(() => {
    const anim = lottie.loadAnimation({
      container: containerRef.current,
      renderer: 'svg',
      loop: false,
      autoplay: true,
      animationData: explosionBurst,
    });

    anim.addEventListener('complete', () => {
      if (onComplete) onComplete();
    });

    return () => anim.destroy();
  }, []);

  return (
    <div
      ref={containerRef}
      className="lottie-effect lottie-effect--ship-explosion"
      style={{ '--effect-size': `${scale * 100}%`, '--effect-offset-y': `${offsetY}px` }}
    />
  );
}

export default ShipExplosionEffect;