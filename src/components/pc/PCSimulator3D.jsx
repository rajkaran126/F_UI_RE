import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { partById } from '../../data/pcParts';

const PURPLE = new THREE.Color('#9333EA');

/**
 * Interactive 3D view (three.js) of the component for the active slot only:
 * the chosen part is shown alone, centred and highlighted purple; an empty slot
 * shows a faint wireframe of that component. Drag to orbit; zoomIn / zoomOut /
 * rotate are exposed via ref.
 */
const PCSimulator3D = forwardRef(function PCSimulator3D({ build, active }, ref) {
  const mountRef = useRef(null);
  const api = useRef({});

  // ---------- one-time scene setup ----------
  useEffect(() => {
    const mount = mountRef.current;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.setClearColor(0xffffff, 1);
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(30, 50, 40);
    scene.add(key, new THREE.AmbientLight(0xffffff, 0.35));

    const camera = new THREE.PerspectiveCamera(34, 1, 1, 500);
    camera.position.set(84, 34, 96);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.minDistance = 6;
    controls.maxDistance = 220;
    controls.enableZoom = false; // zoom with the + / − buttons
    controls.target.set(0, 0, 0);

    // floor shadow
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(40, 48),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.06 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -24;
    scene.add(floor);

    // ---------- part meshes (case is 22w × 46h × 44d, origin at its centre) ----------
    const parts = {};
    const solid = (color, metal = 0.6, rough = 0.4) => new THREE.MeshPhysicalMaterial({ color, metalness: metal, roughness: rough, clearcoat: 0.3 });
    const add = (slot, mesh) => {
      mesh.userData.slot = slot;
      (parts[slot] ||= []).push(mesh);
      scene.add(mesh);
      return mesh;
    };
    const box = (w, h, d, r = 0.4) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 0.01, h / 2 - 0.01, d / 2 - 0.01));

    // case frame: edges + back/bottom panels + a glass side panel
    const caseGroup = new THREE.Group();
    const shell = new THREE.Mesh(box(22, 46, 44, 1.2), solid(0xe4e5ea, 0.35, 0.45)); // light case so the parts read clearly
    shell.material.side = THREE.BackSide; // see inside: render inner walls only
    caseGroup.add(shell);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(22, 46, 44)), new THREE.LineBasicMaterial({ color: 0xb4b6c0 }));
    caseGroup.add(edges);
    const glass = new THREE.Mesh(
      new THREE.PlaneGeometry(42, 44),
      new THREE.MeshPhysicalMaterial({ color: 0xdfe6ff, transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0, side: THREE.DoubleSide }),
    );
    glass.rotation.y = Math.PI / 2;
    glass.position.x = 11.05;
    caseGroup.add(glass);
    caseGroup.traverse((o) => (o.userData.slot = 'case'));
    parts.case = [shell];
    scene.add(caseGroup);

    add('motherboard', new THREE.Mesh(box(1, 30, 26, 0.3), solid(0x1f3a2c, 0.2, 0.6))).position.set(-9.8, 5, -2);
    add('processor', new THREE.Mesh(box(0.8, 4.5, 4.5, 0.2), solid(0xb9bcc4, 0.9, 0.25))).position.set(-9, 12, 0);
    for (let i = 0; i < 4; i++) add('memory', new THREE.Mesh(box(3.4, 13, 0.7, 0.15), solid(0x16161a, 0.4, 0.5))).position.set(-7.6, 9, -6 - i * 1.3);
    add('storage', new THREE.Mesh(box(0.5, 2.2, 8, 0.1), solid(0x0f0f12, 0.3, 0.5))).position.set(-9.1, 2, 2);
    add('gpu', new THREE.Mesh(box(5, 4.5, 26, 0.5), solid(0x2c2c33, 0.8, 0.3))).position.set(-6.2, -2, -2);
    add('psu', new THREE.Mesh(box(15, 8.5, 15, 0.6), solid(0x1b1b20, 0.6, 0.45))).position.set(-1, -18.5, -12);
    // coolers: air tower on the CPU, or a pump + top radiator
    const air = add('cooler', new THREE.Mesh(box(7, 12, 5, 0.4), solid(0xc8cbd2, 0.9, 0.3)));
    air.position.set(-5.4, 12, 0);
    const pump = add('cooler', new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 2, 32), solid(0x1d1d22, 0.5, 0.4)));
    pump.rotation.z = Math.PI / 2;
    pump.position.set(-7.9, 12, 0);
    const radiator = add('cooler', new THREE.Mesh(box(12, 2.6, 36, 0.4), solid(0x2a2a30, 0.7, 0.35)));
    radiator.position.set(-1, 21.4, 0);
    parts.cooler = [air, pump, radiator];

    // ghost material for empty slots
    const ghost = new THREE.MeshBasicMaterial({ color: 0x9a9aa6, transparent: true, opacity: 0.16, wireframe: true });
    const originals = new Map();
    Object.values(parts).flat().forEach((m) => originals.set(m, m.material));

    // ---------- picking ----------
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downAt = null;
    const onDown = (e) => (downAt = [e.clientX, e.clientY]);
    const onUp = (e) => {
      if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) return; // ignore drags
      const r = renderer.domElement.getBoundingClientRect();
      pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(scene.children, true).filter((h) => h.object.visible && h.object.userData.slot && h.object.userData.slot !== 'case');
      const slot = hits[0]?.object.userData.slot || (raycaster.intersectObject(shell).length ? 'case' : null);
      void slot;
    };
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointerup', onUp);

    // ---------- resize + loop ----------
    const resize = () => {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);
    let raf = 0;
    let spin = 0; // remaining auto-rotation (radians) from the rotate button
    const focus = { target: new THREE.Vector3(), dist: 90 };
    const tick = () => {
      // ease the camera onto the focused component
      controls.target.lerp(focus.target, 0.12);
      const off = camera.position.clone().sub(controls.target);
      off.setLength(off.length() + (focus.dist - off.length()) * 0.12);
      camera.position.copy(controls.target).add(off);
      if (spin !== 0) {
        const step = Math.sign(spin) * Math.min(Math.abs(spin), 0.06);
        const off = camera.position.clone().sub(controls.target).applyAxisAngle(new THREE.Vector3(0, 1, 0), step);
        camera.position.copy(controls.target).add(off);
        spin -= step;
      }
      controls.update();
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    tick();

    api.current = {
      ...api.current,
      parts,
      originals,
      ghost,
      caseGroup,
      floor,
      focus,
      zoomFactor: 1,
      zoom: (f) => {
        api.current.zoomFactor = THREE.MathUtils.clamp(api.current.zoomFactor * f, 0.5, 2);
        api.current.refocus?.();
      },
      rotate: () => (spin += Math.PI / 2),
    };

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointerup', onUp);
      controls.dispose();
      renderer.dispose();
      pmrem.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  useImperativeHandle(ref, () => ({
    zoomIn: () => api.current.zoom?.(0.85),
    zoomOut: () => api.current.zoom?.(1.18),
    rotate: () => api.current.rotate?.(),
  }));

  // ---------- show only the active slot's component ----------
  useEffect(() => {
    const { parts, originals, ghost, caseGroup, floor, focus } = api.current;
    if (!parts) return;
    const cooler = build.cooler && partById('cooler', build.cooler);
    const mem = build.memory && partById('memory', build.memory);
    const gpu = build.gpu && partById('gpu', build.gpu);
    const chosen = Boolean(build[active]);

    caseGroup.visible = active === 'case';
    for (const [slot, meshes] of Object.entries(parts)) {
      if (slot === 'case') continue;
      meshes.forEach((m, i) => {
        let visible = slot === active;
        if (visible && slot === 'cooler') visible = cooler ? (cooler.kind === 'air' ? i === 0 : i > 0) : i === 0;
        if (visible && slot === 'memory') visible = mem ? i < mem.sticks : true;
        if (slot === 'cooler' && cooler?.kind === 'liquid' && i === 2) m.scale.z = cooler.radiator === 360 ? 1 : 0.68;
        if (slot === 'gpu' && gpu) m.scale.z = 0.72 + ((gpu.length - 240) / 96) * 0.28;
        m.visible = visible;
        const base = originals.get(m);
        m.material = chosen ? base : ghost;
        // the selected component glows purple
        base.emissive = PURPLE;
        base.emissiveIntensity = 0.5;
      });
    }
    const shell = parts.case[0];
    shell.material.emissive = PURPLE;
    shell.material.emissiveIntensity = chosen ? 0.18 : 0;
    shell.material.transparent = !chosen;
    shell.material.opacity = chosen ? 1 : 0.15;

    // frame the visible component
    api.current.refocus = () => {
      const box = new THREE.Box3();
      if (active === 'case') box.setFromObject(caseGroup);
      else parts[active].filter((m) => m.visible).forEach((m) => box.expandByObject(m));
      if (box.isEmpty()) return;
      const size = box.getSize(new THREE.Vector3());
      focus.target.copy(box.getCenter(new THREE.Vector3()));
      focus.dist = Math.max(size.x, size.y, size.z) * 2.3 * (api.current.zoomFactor || 1) + 8;
      floor.position.set(focus.target.x, box.min.y - 0.4, focus.target.z);
      floor.scale.setScalar(Math.max(size.x, size.z) / 40 + 0.3);
    };
    api.current.zoomFactor = 1;
    api.current.refocus();
  }, [build, active]);

  return <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" role="img" aria-label="3D view of the selected component. Drag to rotate." />;
});

export default PCSimulator3D;
