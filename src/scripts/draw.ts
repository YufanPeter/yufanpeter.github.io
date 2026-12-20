// Draws an architecture drawing stroke by stroke, in document order, once it scrolls into view.
// Animations only fill backwards, so without JavaScript, or once finished, the plain SVG shows.
const TOTAL = 7000;

function prepare(svg: SVGSVGElement) {
  let at = 0;
  const marks = [...svg.querySelectorAll<SVGGeometryElement | SVGTextElement>('path, text')].map((el) => {
    let frames: Keyframe[];
    let ms: number;
    if (el instanceof SVGTextElement) {
      // Written from left to right
      ms = 120 + el.getComputedTextLength() * 1.6;
      frames = [{ clipPath: 'inset(-10% 102% -10% -2%)' }, { clipPath: 'inset(-10% -2% -10% -2%)' }];
    } else if (getComputedStyle(el).stroke === 'none' || el.hasAttribute('stroke-dasharray')) {
      ms = 260;
      frames = [{ opacity: 0 }, { opacity: 1 }];
    } else {
      const length = el.getTotalLength();
      const dash = { strokeDasharray: `${length}px ${length}px` };
      ms = Math.min(700, 110 + length * 0.45);
      frames = [
        { ...dash, strokeDashoffset: `${length}px`, opacity: 0 },
        { opacity: 1, offset: 0.01 },
        { ...dash, strokeDashoffset: '0px', opacity: 1 },
      ];
    }
    const mark = { el, frames, ms, at };
    at += ms * 0.5; // the next stroke starts before this one ends
    return mark;
  });
  const scale = TOTAL / at;
  return marks.map(({ el, frames, ms, at }) => {
    const animation = el.animate(frames, { duration: ms * scale, delay: at * scale, easing: 'ease-out', fill: 'backwards' });
    animation.pause();
    return animation;
  });
}

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  for (const sheet of document.querySelectorAll('.sheet')) {
    const strokes = prepare(sheet.querySelector<SVGSVGElement>('.drawing')!);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        strokes.forEach((stroke) => stroke.play());
      },
      { threshold: 0.3 },
    );
    observer.observe(sheet);
  }
}
