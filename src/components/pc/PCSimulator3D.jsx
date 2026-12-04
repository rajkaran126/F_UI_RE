import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { partById } from '../../data/pcParts';

const PURPLE = new THREE.Color('#9333EA');

/**
 * Interactive 3D model of the build (three.js). Chosen parts are solid, empty
 * slots are ghosted outlines, the active slot glows purple. Drag to orbit;
 * click a part to pick its slot. Exposes zoomIn / zoomOut / rotate via ref.
 */
const PCSimulator3D = forwardRef(function PCSimulator3D({ build, active, onPick, panelOpen }, ref) {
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
    controls.minDistance = 55;
    controls.maxDistance = 170;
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
      if (slot) api.current.onPick?.(slot);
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
    const tick = () => {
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
      glass,
      zoom: (f) => {
        const off = camera.position.clone().sub(controls.target);
        const len = THREE.MathUtils.clamp(off.length() * f, controls.minDistance, controls.maxDistance);
        camera.position.copy(controls.target).add(off.setLength(len));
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

  // ---------- reflect the build in the scene ----------
  useEffect(() => {
    api.current.onPick = onPick;
    const { parts, originals, ghost, glass } = api.current;
    if (!parts) return;
    const cooler = build.cooler && partById('cooler', build.cooler);
    const mem = build.memory && partById('memory', build.memory);
    const gpu = build.gpu && partById('gpu', build.gpu);
    for (const [slot, meshes] of Object.entries(parts)) {
      meshes.forEach((m, i) => {
        const chosen = Boolean(build[slot]);
        let visible = true;
        if (slot === 'cooler') {
          // air tower, or pump + radiator; ghost shows the air tower
          visible = cooler ? (cooler.kind === 'air' ? i === 0 : i > 0) : i === 0;
          if (cooler?.kind === 'liquid' && i === 2) m.scale.z = cooler.radiator === 360 ? 1 : 0.68;
        }
        if (slot === 'memory') visible = mem ? i < mem.sticks : true;
        if (slot === 'gpu' && gpu) m.scale.z = 0.72 + ((gpu.length - 240) / 96) * 0.28;
        m.visible = visible;
        if (slot === 'case') return;
        const base = originals.get(m);
        m.material = chosen ? base : ghost;
        if (chosen) {
          base.emissive = slot === active ? PURPLE : new THREE.Color(0x000000);
          base.emissiveIntensity = slot === active ? 0.55 : 0;
        }
      });
    }
    // case: tint purple when it is the active slot
    const shell = parts.case[0];
    shell.material.emissive = active === 'case' ? PURPLE : new THREE.Color(0x000000);
    shell.material.emissiveIntensity = active === 'case' ? 0.25 : 0;
    shell.material.opacity = build.case ? 1 : 0.12;
    shell.material.transparent = !build.case;
    glass.visible = Boolean(build.case) && !panelOpen;
  }, [build, active, onPick, panelOpen]);

  return <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" role="img" aria-label="3D model of your PC build. Drag to rotate." />;
});

export default PCSimulator3D;
