import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

let activeViewer = null;

function disposeViewer() {
  if (!activeViewer) return;
  cancelAnimationFrame(activeViewer.animationFrame);
  activeViewer.controls.dispose();
  activeViewer.resizeObserver.disconnect();
  activeViewer.scene.traverse((object) => {
    if (object.geometry) object.geometry.dispose();
    if (object.material) {
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      materials.forEach((material) => material.dispose());
    }
  });
  activeViewer.renderer.dispose();
  activeViewer.renderer.domElement.remove();
  activeViewer = null;
}

function createViewer(modelUrl) {
  const container = document.getElementById('car3dViewer');
  if (!container) return;
  disposeViewer();
  container.innerHTML = '';

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x090d0f);

  const camera = new THREE.PerspectiveCamera(38, container.clientWidth / Math.max(container.clientHeight, 1), 0.1, 100);
  camera.position.set(5.2, 3.1, 5.8);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  container.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xd8f4f3, 0x14191b, 2.1));
  const keyLight = new THREE.DirectionalLight(0xffffff, 3.0);
  keyLight.position.set(4, 7, 5);
  scene.add(keyLight);
  const tealLight = new THREE.PointLight(0x00a19b, 30, 12);
  tealLight.position.set(-3, 2.5, -3);
  scene.add(tealLight);

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(4.2, 64),
    new THREE.MeshStandardMaterial({ color: 0x101719, roughness: 0.88, metalness: 0.15 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.02;
  scene.add(floor);

  const grid = new THREE.GridHelper(8, 24, 0x087c78, 0x203436);
  grid.position.y = -0.012;
  scene.add(grid);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.055;
  controls.target.set(0, 0.65, 0);
  controls.minDistance = 3.1;
  controls.maxDistance = 12;
  controls.maxPolarAngle = Math.PI * 0.48;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.65;

  const loader = new GLTFLoader();
  loader.load(
    modelUrl,
    (gltf) => {
      const model = gltf.scene;
      const bounds = new THREE.Box3().setFromObject(model);
      const center = bounds.getCenter(new THREE.Vector3());
      model.position.sub(center);
      const size = bounds.getSize(new THREE.Vector3());
      const scale = 4.6 / Math.max(size.x, size.y, size.z);
      model.scale.setScalar(scale);
      model.position.y += (size.y * scale) / 2 + 0.02;
      model.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
          if (child.material) child.material.needsUpdate = true;
        }
      });
      scene.add(model);
      container.dataset.modelLoaded = 'true';
    },
    undefined,
    (error) => {
      console.error('Не удалось загрузить GLB-модель:', error);
      container.innerHTML = '<div class="viewer-error">Не удалось загрузить 3D-модель. Проверьте наличие файла models/mercedes-f1.glb и доступ к Three.js CDN.</div>';
    }
  );

  const resizeObserver = new ResizeObserver(() => {
    if (!container.isConnected) return;
    camera.aspect = container.clientWidth / Math.max(container.clientHeight, 1);
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  });
  resizeObserver.observe(container);

  const viewerState = { scene, camera, renderer, controls, animationFrame: 0, resizeObserver };
  const render = () => {
    controls.update();
    renderer.render(scene, camera);
    viewerState.animationFrame = requestAnimationFrame(render);
  };
  activeViewer = viewerState;
  render();
}

window.addEventListener('car-detail-rendered', (event) => {
  createViewer(event.detail?.modelUrl || '/models/mercedes-f1.glb');
});

document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-camera-view]');
  if (!button || !activeViewer) return;

  const { camera, controls } = activeViewer;
  controls.autoRotate = false;
  const target = controls.target;

  switch (button.dataset.cameraView) {
    case 'front':
      camera.position.set(5.5, 1.8, 0.01);
      break;
    case 'side':
      camera.position.set(0.01, 1.8, 6.2);
      break;
    case 'reset':
      camera.position.set(5.2, 3.1, 5.8);
      controls.autoRotate = true;
      break;
    case 'zoom-in':
      controls.dollyIn(1.25);
      break;
    case 'zoom-out':
      controls.dollyOut(1.25);
      break;
  }
  if (button.dataset.cameraView === 'front' || button.dataset.cameraView === 'side' || button.dataset.cameraView === 'reset') {
    camera.lookAt(target);
    controls.update();
  }
});

window.addEventListener('hashchange', () => {
  if (location.hash !== '#/car-detail') disposeViewer();
});
