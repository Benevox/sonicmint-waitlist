import * as THREE from "three";

const OUTLINE = 0x18092e;
const SEGMENTS = 400;
const RADIAL = 16;

// Cable curve from the Figma vector, in its own 475 x 429 coordinate space.
const FIGMA = [
  [[383.05, 4.1], [429.55, 23.4], [465.55, 40.4], [468.55, 96.4]],
  [[468.55, 96.4], [475.55, 201.4], [341.55, 246.4], [184.55, 269.4]],
  [[184.55, 269.4], [78.55, 284.4], [2.55, 310.4], [6.55, 351.4]],
  [[6.55, 351.4], [9.55, 382.4], [77.88, 364.93], [87.28, 422.17]],
];

type Point = { x: number; y: number };

// The scene works in page pixels with y pointing down, flipped to three's y-up.
const v = (x: number, y: number) => new THREE.Vector3(x, -y, 0);

function buildCurve(start: Point, end: Point, wide: boolean, lead: number) {
  const path = new THREE.CurvePath<THREE.Vector3>();
  if (wide) {
    // Stretch the design's curve so it runs exactly from the headset to the jack.
    const [sx, sy] = FIGMA[0][0];
    const [ex, ey] = FIGMA[3][3];
    const kx = (end.x - start.x) / (ex - sx);
    const ky = (end.y - start.y) / (ey - sy);
    for (const segment of FIGMA) {
      const [a, b, c, d] = segment.map(([x, y]) => v(start.x + (x - sx) * kx, start.y + (y - sy) * ky));
      path.add(new THREE.CubicBezierCurve3(a, b, c, d));
    }
  } else {
    // Leave in the direction the painted cord is heading (down and right), so it
    // covers the cut end in the artwork, then drop into the jack from above.
    const h = end.y - start.y;
    path.add(
      new THREE.CubicBezierCurve3(
        v(start.x, start.y),
        v(start.x + 0.9 * lead, start.y + 0.43 * lead),
        v(end.x, end.y - h * 0.6),
        v(end.x, end.y),
      ),
    );
  }
  return path;
}

function createToon() {
  const gradient = new THREE.DataTexture(new Uint8Array([120, 190, 255]), 3, 1, THREE.RedFormat);
  gradient.needsUpdate = true;
  const outline = new THREE.MeshBasicMaterial({ color: OUTLINE, side: THREE.BackSide });
  const make = (color: number) => new THREE.MeshToonMaterial({ color, gradientMap: gradient });
  return { gradient, outline, make };
}

/** The jack plug, modelled along +X with its tip forward, sized like the Figma plug. */
function createPlug(toon: ReturnType<typeof createToon>) {
  const plug = new THREE.Group();
  const part = (from: number, to: number, radius: number, color: number) => {
    const geometry = new THREE.CylinderGeometry(radius, radius, to - from, 24);
    geometry.rotateZ(-Math.PI / 2);
    const mesh = new THREE.Mesh(geometry, toon.make(color));
    mesh.position.x = (from + to) / 2;
    const hull = new THREE.Mesh(geometry, toon.outline);
    hull.scale.set(1 + 2 / (to - from), 1 + 1.3 / radius, 1 + 1.3 / radius);
    mesh.add(hull);
    plug.add(mesh);
  };
  part(0, 9, 4.2, 0xec4da8); // strain relief
  part(7, 21, 7.5, 0x8934f3); // body
  part(21, 27, 7.8, 0xf5c832); // collar
  part(27, 36, 3.6, 0xf7c729); // metal tip
  return plug;
}

export function createCable(root: HTMLElement, canvas: HTMLCanvasElement) {
  const startEl = root.querySelector<HTMLElement>("[data-cable-start]");
  const endEl = root.querySelector<HTMLElement>("[data-cable-end]");
  if (!startEl || !endEl) return () => {};

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch {
    return () => {}; // No WebGL: the page still works, just without the cable.
  }

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(0, 1, 0, -1, -1000, 1000);
  scene.add(new THREE.AmbientLight(0xffffff, 1.4));
  const sun = new THREE.DirectionalLight(0xffffff, 2);
  sun.position.set(-0.5, 0.8, 1);
  scene.add(sun);

  const toon = createToon();
  const cable = new THREE.Mesh(new THREE.BufferGeometry(), toon.make(0xef4da9));
  const casing = new THREE.Mesh(new THREE.BufferGeometry(), toon.outline);
  const plug = createPlug(toon);
  scene.add(casing, cable, plug);

  const forward = new THREE.Vector3(1, 0, 0);
  let curve: THREE.CurvePath<THREE.Vector3> | null = null;
  let scale = 1;
  let plugScale = 1;
  let connectAt = 1;
  let target = 0;
  let initial = 0.1;
  let progress = -1;
  let frame = 0;
  let connected = false;

  const draw = () => {
    frame = 0;
    if (!curve) return;
    progress = reduced.matches || progress < 0 ? target : progress + (target - progress) * 0.16;
    if (Math.abs(target - progress) < 0.001) progress = target;

    const steps = Math.max(1, Math.round(SEGMENTS * progress));
    cable.geometry.setDrawRange(0, steps * RADIAL * 6);
    casing.geometry.setDrawRange(0, steps * RADIAL * 6);

    const t = steps / SEGMENTS;
    const tip = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t);
    plug.position.copy(tip).addScaledVector(tangent, -3 * plugScale);
    plug.quaternion.setFromUnitVectors(forward, tangent);
    plug.rotateX(progress * Math.PI * 4); // the plug turns as it travels
    plug.scale.setScalar(plugScale);
    renderer.render(scene, camera);

    const now = progress > 0.995;
    if (now !== connected) {
      connected = now;
      endEl.style.filter = now ? "drop-shadow(0 0 12px rgb(139 92 246 / 0.7))" : "";
      if (now && !reduced.matches) {
        endEl.animate(
          // Glow only: moving the device would pull the jack away from the plug.
          [{ filter: "none" }, { filter: "drop-shadow(0 0 30px #8b5cf6)" }, { filter: endEl.style.filter }],
          { duration: 600, easing: "ease-out" },
        );
      }
    }

    if (progress !== target) schedule();
  };

  const schedule = () => {
    frame ||= requestAnimationFrame(draw);
  };

  const onScroll = () => {
    const scrolled = Math.max(0, window.scrollY / connectAt);
    target = reduced.matches ? 1 : Math.min(1, initial + (1 - initial) * scrolled);
    schedule();
  };

  const measure = () => {
    const base = root.getBoundingClientRect();
    const a = startEl.getBoundingClientRect();
    const b = endEl.getBoundingClientRect();
    // Headset cord and centre of the jack's hole, as fractions of the two artworks.
    const start = { x: a.left - base.left + a.width * 0.185, y: a.top - base.top + a.height * 0.809 };
    const jack = { x: b.left - base.left + b.width * 0.3236, y: b.top - base.top + b.height * 0.4395 };
    const wide = window.innerWidth >= 1024;
    scale = a.width / 505;
    // The plug is sized to the interface, not to the headset art, so it always fits.
    plugScale = b.width / 219;
    // Stop the cable short of the jack, so the plug's collar ends up seated on it
    // with the metal tip inside. Built twice to aim along the final direction.
    const seat = 24 * plugScale;
    let end = { x: jack.x, y: jack.y - seat };
    const approach = buildCurve(start, end, wide, a.width * 0.25).getTangentAt(1);
    end = { x: jack.x - approach.x * seat, y: jack.y + approach.y * seat };
    curve = buildCurve(start, end, wide, a.width * 0.25);
    // Hide whatever has gone below the mouth of the jack.
    renderer.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 1, 0), jack.y)];
    // Desktop: before any scrolling the cord already runs off the bottom of the
    // screen. Smaller screens start with a short length at the headset.
    initial = 0.1;
    if (wide) {
      const fold = window.innerHeight - (base.top + window.scrollY) + 30;
      while (initial < 0.9 && -curve.getPointAt(initial).y < fold) initial += 0.01;
    }
    connectAt = Math.max(200, base.top + window.scrollY + jack.y - window.innerHeight * 0.6);

    cable.geometry.dispose();
    casing.geometry.dispose();
    cable.geometry = new THREE.TubeGeometry(curve, SEGMENTS, 3.4 * scale, RADIAL);
    casing.geometry = new THREE.TubeGeometry(curve, SEGMENTS, 5.8 * scale, RADIAL);

    const width = base.width;
    const height = jack.y + 60;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    camera.right = width;
    camera.bottom = -height;
    camera.updateProjectionMatrix();
    progress = -1;
    onScroll();
  };

  const observer = new ResizeObserver(measure);
  observer.observe(root);
  window.addEventListener("scroll", onScroll, { passive: true });
  reduced.addEventListener("change", onScroll);

  return () => {
    observer.disconnect();
    window.removeEventListener("scroll", onScroll);
    reduced.removeEventListener("change", onScroll);
    cancelAnimationFrame(frame);
    scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        (object.material as THREE.Material).dispose();
      }
    });
    toon.gradient.dispose();
    renderer.dispose();
  };
}
