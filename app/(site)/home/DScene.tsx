"use client";

import { useEffect, useRef } from "react";
import {
  ACESFilmicToneMapping,
  AmbientLight,
  CanvasTexture,
  ClampToEdgeWrapping,
  DirectionalLight,
  ExtrudeGeometry,
  Mesh,
  MeshStandardMaterial,
  Path,
  PerspectiveCamera,
  PointLight,
  Scene,
  Shape,
  SRGBColorSpace,
  Vector2,
  WebGLRenderer,
} from "three";

import type { Quality } from "../lib/device";
import { drawMosaic, mosaicCanvas } from "./dMosaic";
import { MONOGRAM, MONOGRAM_ASPECT } from "./monogram";

/* ═══════════════════════════════════════════════════════════════
   LA D EN 3D
   El monograma de Darkside extruido (trazado desde LOGO1.png).
   Estética de logo de videojuego de mundo abierto: la cara de la D
   lleva adentro un mosaico de fotos del SkatePark Underfest
   (dMosaic.ts) y el borde es metal claro, que se lee como el contorno
   del logo.
   Apagada: las fotos casi no se ven, con una luz roja que la recorre.
   Al encender: da un giro y las fotos se iluminan.
   Escrita con three.js directo (solo las piezas que usa) para que el
   celular descargue y procese lo mínimo.
   ═══════════════════════════════════════════════════════════════ */

const RED = 0xe50914;
const FOV = 32;

type DSceneProps = {
  on: boolean;
  visible: boolean;
  quality: Quality;
  onReady: () => void;
  onContextLost: () => void;
  onContextRestored: () => void;
};

export default function DScene({ on, visible, quality, onReady, onContextLost, onContextRestored }: DSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  /* Estado que lee el loop sin reiniciar la escena */
  const live = useRef({ on, visible, spinStart: null as number | null });
  const callbacks = useRef({ onReady, onContextLost, onContextRestored });

  useEffect(() => {
    callbacks.current = { onReady, onContextLost, onContextRestored };
  });

  useEffect(() => {
    if (on && !live.current.on) live.current.spinStart = performance.now() / 1000;
    live.current.on = on;
  }, [on]);

  useEffect(() => {
    live.current.visible = visible;
  }, [visible]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: quality === "high", powerPreference: "high-performance" });
    renderer.setPixelRatio(quality === "low" ? 1 : Math.min(window.devicePixelRatio, 1.75));
    /* mismo ajuste de color "de cine" que tenía la versión anterior */
    renderer.toneMapping = ACESFilmicToneMapping;

    const scene = new Scene();
    const camera = new PerspectiveCamera(FOV, 1, 0.1, 50);
    camera.position.set(0, 0, 5);

    /* Luces: contraluz tenue, luz de frente (sube al encender) y la roja que gira */
    scene.add(new AmbientLight(0xffffff, 0.05));
    const rim = new DirectionalLight(0xffffff, 0.9);
    rim.position.set(-2, 3, -4);
    const key = new DirectionalLight(0xffffff, 0.05);
    key.position.set(0, 1.5, 4);
    const lamp = new PointLight(RED, 16, 0, 2);
    scene.add(rim, key, lamp);

    /* La letra */
    const shapes = MONOGRAM.map(({ outer, holes }) => {
      const shape = new Shape(outer.map(([x, y]) => new Vector2(x, y)));
      shape.holes = holes.map((hole) => new Path(hole.map(([x, y]) => new Vector2(x, y))));
      return shape;
    });
    const geometry = new ExtrudeGeometry(shapes, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.014,
      bevelSegments: quality === "low" ? 1 : 4,
    });
    geometry.center();

    /* Cara: el mosaico de fotos. Las coordenadas de la letra van de
       -0.3965 a 0.3965 (ancho) y de -0.5 a 0.5 (alto): se llevan a 0–1.
       Arranca oscuro y las fotos aparecen cuando terminan de cargar. */
    const mosaic = mosaicCanvas(quality === "low" ? 640 : 1024);
    const photos = new CanvasTexture(mosaic);
    let disposed = false;
    drawMosaic(mosaic, quality === "low" ? 384 : 640).then((ok) => {
      if (ok && !disposed) photos.needsUpdate = true;
    });
    photos.colorSpace = SRGBColorSpace;
    photos.wrapS = photos.wrapT = ClampToEdgeWrapping;
    photos.repeat.set(1 / MONOGRAM_ASPECT, 1);
    photos.offset.set(0.5, 0.5);
    photos.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    const face = new MeshStandardMaterial({
      color: 0xffffff,
      map: photos,
      emissive: 0xffffff,
      emissiveMap: photos,
      emissiveIntensity: 0.1,
      metalness: 0.1,
      roughness: 0.75,
    });
    /* Borde y laterales: metal claro, un poco gastado */
    const edge = new MeshStandardMaterial({
      color: 0xd9d2c3,
      emissive: RED,
      emissiveIntensity: 0,
      metalness: 0.7,
      roughness: 0.42,
    });
    /* ExtrudeGeometry: grupo 0 = caras, grupo 1 = laterales y bisel */
    const mesh = new Mesh(geometry, [face, edge]);
    scene.add(mesh);

    /* Tamaño: que la letra entre en el cuadro */
    const resize = () => {
      const { clientWidth: w, clientHeight: h } = canvas;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const viewH = 2 * Math.tan((FOV * Math.PI) / 360) * camera.position.z;
      const viewW = viewH * camera.aspect;
      mesh.scale.setScalar(Math.min(viewH * 0.8, (viewW * 0.8) / MONOGRAM_ASPECT));
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    /* Si el navegador libera la placa de video, se ve la D plana */
    const lost = (e: Event) => {
      e.preventDefault();
      callbacks.current.onContextLost();
    };
    const restored = () => callbacks.current.onContextRestored();
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restored);

    let last = performance.now();
    let frame = 0;
    let first = true;
    const tick = () => {
      frame = requestAnimationFrame(tick);
      /* fuera de pantalla no dibuja (ahorra batería) */
      if (!live.current.visible && !first) return;

      const now = performance.now();
      const delta = Math.min((now - last) / 1000, 0.1);
      last = now;
      const t = now / 1000;
      const k = 1 - Math.exp(-delta * 3);
      const isOn = live.current.on;

      lamp.position.set(Math.sin(t * 0.7) * 1.6, Math.cos(t * 0.9) * 1.1, 1.5);
      lamp.intensity += ((isOn ? 48 : 16) - lamp.intensity) * k;
      key.intensity += ((isOn ? 2.6 : 0.05) - key.intensity) * k;
      face.emissiveIntensity += ((isOn ? 0.95 : 0.1) - face.emissiveIntensity) * k;
      edge.emissiveIntensity += ((isOn ? 0.12 : 0) - edge.emissiveIntensity) * k;

      let spin = 0;
      const start = live.current.spinStart;
      if (start !== null) {
        const p = Math.min(1, (t - start) / 1.2);
        spin = (1 - Math.pow(1 - p, 3)) * Math.PI * 2;
        if (p >= 1) live.current.spinStart = null;
      }
      mesh.rotation.y = Math.sin(t * 0.5) * 0.28 + spin;
      mesh.rotation.x = Math.sin(t * 0.35) * 0.08;

      renderer.render(scene, camera);
      if (first) {
        first = false;
        callbacks.current.onReady();
      }
    };
    frame = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
      geometry.dispose();
      face.dispose();
      edge.dispose();
      photos.dispose();
      renderer.dispose();
    };
  }, [quality]);

  /* Difuminado de abajo hacia arriba: la base de la D se desvanece */
  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none block h-full w-full [-webkit-mask-image:linear-gradient(to_top,transparent_6%,rgba(0,0,0,0.45)_26%,#000_62%)] [mask-image:linear-gradient(to_top,transparent_6%,rgba(0,0,0,0.45)_26%,#000_62%)]"
    />
  );
}
