import {
  AmbientLight,
  Box3,
  BoxGeometry,
  DirectionalLight,
  Group,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  Sphere,
  Vector3,
  WebGLRenderer,
} from "three";

/* The hero monogram as a real lit object. Loaded only after the first paint,
   only when WebGL exists and the visitor has not asked for reduced motion.
   It is fitted into the free area of the hero (passed in by the caller) using
   its bounding sphere, so no rotation can ever push it over the copy. */

const ORANGE = "#ff6b35";
const CREAM = "#f3efe8";
const INK = "#1a1512";

export type Rect = { x: number; y: number; w: number; h: number };

function bar(
  width: number,
  height: number,
  depth: number,
  x: number,
  y: number,
  angle: number,
): Mesh {
  const mesh = new Mesh(new BoxGeometry(width, height, depth));
  mesh.position.set(x, y, 0);
  mesh.rotation.z = angle;
  return mesh;
}

function buildLetterA(material: MeshStandardMaterial, depth: number): Group {
  const letter = new Group();
  letter.add(bar(0.32, 2.2, depth, -0.42, 0, -0.3));
  letter.add(bar(0.32, 2.2, depth, 0.42, 0, 0.3));
  letter.add(bar(0.92, 0.28, depth, 0, -0.12, 0));
  letter.children.forEach((child) => {
    (child as Mesh).material = material;
  });
  return letter;
}

function buildLetterE(material: MeshStandardMaterial, depth: number): Group {
  const letter = new Group();
  letter.add(bar(0.32, 2.2, depth, -0.52, 0, 0));
  letter.add(bar(1.3, 0.3, depth, 0.06, 0.95, 0));
  letter.add(bar(1.02, 0.3, depth, -0.08, 0, 0));
  letter.add(bar(1.3, 0.3, depth, 0.06, -0.95, 0));
  letter.children.forEach((child) => {
    (child as Mesh).material = material;
  });
  return letter;
}

type Lights = {
  ambient: AmbientLight;
  key: DirectionalLight;
  rim: DirectionalLight;
  fill: DirectionalLight;
};

function paintTheme(theme: string, materials: MeshStandardMaterial[], lights: Lights): void {
  const light = theme === "light";
  materials[1].color.set(light ? INK : CREAM);
  lights.ambient.intensity = light ? 1.1 : 0.3;
  lights.ambient.color.set(light ? "#ffffff" : "#2a1d16");
  lights.key.intensity = light ? 2.9 : 3.0;
  lights.key.color.set(light ? "#e2551f" : ORANGE);
  lights.rim.intensity = light ? 1.3 : 2.2;
  lights.rim.color.set(light ? "#ffffff" : CREAM);
  lights.fill.intensity = light ? 0.8 : 0.9;
  lights.fill.color.set(light ? "#ffd9c6" : "#ff9a6b");
}

export function mount(host: HTMLElement, getFree: () => Rect): () => void {
  const scene = new Scene();
  const camera = new PerspectiveCamera(36, 1, 0.1, 100);

  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setClearAlpha(0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  const canvas = renderer.domElement;
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
  canvas.setAttribute("aria-hidden", "true");
  host.appendChild(canvas);

  const orange = new MeshStandardMaterial({ color: ORANGE, roughness: 0.34, metalness: 0.18 });
  const accent = new MeshStandardMaterial({ color: CREAM, roughness: 0.5, metalness: 0.04 });
  const depth = 0.6;

  const monogram = new Group();
  const letterA = buildLetterA(orange, depth);
  const letterE = buildLetterE(accent, depth);
  letterA.position.x = -0.98;
  letterE.position.x = 0.98;
  monogram.add(letterA, letterE);
  monogram.rotation.set(0.12, -0.52, 0);
  scene.add(monogram);

  const lights: Lights = {
    ambient: new AmbientLight("#2a1d16", 0.3),
    key: new DirectionalLight(ORANGE, 3),
    rim: new DirectionalLight(CREAM, 2.2),
    fill: new DirectionalLight("#ff9a6b", 0.9),
  };
  lights.key.position.set(2.9, 3.6, 3.1);
  lights.rim.position.set(-3.2, 1.2, -2.4);
  lights.fill.position.set(0.6, -2.4, 2.4);
  scene.add(lights.ambient, lights.key, lights.rim, lights.fill);

  paintTheme(document.documentElement.dataset.theme ?? "dark", [orange, accent], lights);
  const themeObserver = new MutationObserver(() => {
    paintTheme(document.documentElement.dataset.theme ?? "dark", [orange, accent], lights);
  });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  const bounds = new Box3().setFromObject(monogram);
  const sphere = bounds.getBoundingSphere(new Sphere());
  const radius = Math.max(sphere.radius, 0.001);
  const distance = radius * 5.2;
  const center = new Vector3();

  function fit(): void {
    const width = host.clientWidth || 1;
    const height = host.clientHeight || 1;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    camera.position.set(0, 0, distance);
    camera.lookAt(0, 0, 0);

    const free = getFree();
    const unitsPerPixel = (2 * distance * Math.tan((camera.fov * Math.PI) / 360)) / height;
    const radiusPx = radius / unitsPerPixel;
    const scale = Math.min(free.w / (2 * radiusPx), free.h / (2 * radiusPx)) * 0.84;
    monogram.scale.setScalar(Math.max(scale, 0.001));

    const hostBox = host.getBoundingClientRect();
    const cx = free.x + free.w / 2;
    const cy = free.y + free.h / 2;
    monogram.position.set((cx - width / 2) * unitsPerPixel, -(cy - height / 2) * unitsPerPixel, 0);
    monogram.updateMatrixWorld();

    host.dataset.aeBox = JSON.stringify({
      x: Math.round(hostBox.left + cx - radiusPx * scale),
      y: Math.round(hostBox.top + cy - radiusPx * scale),
      w: Math.round(radiusPx * scale * 2),
      h: Math.round(radiusPx * scale * 2),
    });
  }

  fit();
  const sizeObserver = new ResizeObserver(fit);
  sizeObserver.observe(host);
  window.addEventListener("resize", fit);

  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let visible = true;
  let frame = 0;

  function handleMove(event: PointerEvent): void {
    const box = host.getBoundingClientRect();
    targetX = ((event.clientX - box.left) / box.width - 0.5) * 2;
    targetY = ((event.clientY - box.top) / box.height - 0.5) * 2;
  }

  function reset(): void {
    targetX = 0;
    targetY = 0;
  }

  function render(): void {
    frame = 0;
    if (!visible) return;
    currentX += (targetX - currentX) * 0.08;
    currentY += (targetY - currentY) * 0.08;
    monogram.rotation.y = -0.52 + currentX * 0.34;
    monogram.rotation.x = 0.12 - currentY * 0.24;
    renderer.render(scene, camera);
    frame = window.requestAnimationFrame(render);
  }

  const visibility = new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
    if (visible && !frame) frame = window.requestAnimationFrame(render);
  });
  visibility.observe(host);

  window.addEventListener("pointermove", handleMove, { passive: true });
  document.documentElement.addEventListener("pointerleave", reset);
  frame = window.requestAnimationFrame(render);

  return () => {
    if (frame) window.cancelAnimationFrame(frame);
    window.removeEventListener("pointermove", handleMove);
    window.removeEventListener("resize", fit);
    document.documentElement.removeEventListener("pointerleave", reset);
    visibility.disconnect();
    sizeObserver.disconnect();
    themeObserver.disconnect();
    monogram.traverse((child) => {
      const mesh = child as Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
    });
    orange.dispose();
    accent.dispose();
    renderer.dispose();
    canvas.remove();
  };
}
