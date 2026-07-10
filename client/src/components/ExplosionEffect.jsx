import { useEffect, useRef } from 'react';
import lottie from 'lottie-web';
import explosionAnimation from '../assets/animations/fire.json';
import './LottieEffect.css';

function ExplosionEffect({ scale = 1, offsetY = 0, loop = true }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const anim = lottie.loadAnimation({
      container: containerRef.current,
      renderer: 'svg',
      loop,
      autoplay: true,
      animationData: explosionAnimation,
    });

    return () => anim.destroy();
  }, [loop]);

  return (
    <div
      ref={containerRef}
      className="lottie-effect lottie-effect--explosion"
      style={{ '--effect-size': `${scale * 100}%`, '--effect-offset-y': `${offsetY}px` }}
    />
  );
}

export default ExplosionEffect;