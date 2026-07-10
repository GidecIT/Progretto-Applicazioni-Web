import { useEffect, useRef } from 'react';
import lottie from 'lottie-web';
import splashAnimation from '../assets/animations/splash_water.json';
import './LottieEffect.css';

function SplashEffect({ scale = 1.5, offsetY = -10 }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const anim = lottie.loadAnimation({
      container: containerRef.current,
      renderer: 'svg',
      loop: false,
      autoplay: true,
      animationData: splashAnimation,
    });

    return () => anim.destroy();
  }, []);

  return (
    <div
      ref={containerRef}
      className="lottie-effect lottie-effect--splash"
      style={{ '--effect-size': `${scale * 100}%`, '--effect-offset-y': `${offsetY}px` }}
    />
  );
}

export default SplashEffect;