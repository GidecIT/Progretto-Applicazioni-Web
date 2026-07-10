import { useEffect, useRef } from 'react';
import lottie from 'lottie-web';
import smokeAnimation from '../assets/animations/smoke_postin.json';
import './LottieEffect.css';

function SmokeEffect({ scale = 1.8, offsetY = -20 }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const anim = lottie.loadAnimation({
      container: containerRef.current,
      renderer: 'svg',
      loop: true,
      autoplay: true,
      animationData: smokeAnimation,
    });

    return () => anim.destroy();
  }, []);

  return (
    <div
      ref={containerRef}
      className="lottie-effect lottie-effect--smoke"
      style={{ '--effect-size': `${scale * 100}%`, '--effect-offset-y': `${offsetY}px` }}
    />
  );
}

export default SmokeEffect;