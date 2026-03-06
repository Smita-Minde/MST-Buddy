import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import chatbotUrl from './chatbot.glb?url';
// Setup basic sizing and variables
const container = document.getElementById('chatbot-container');
const width = container.clientWidth;
const height = container.clientHeight;

// Initialize Scene
const scene = new THREE.Scene();

// Camera setup for widget sizes
const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
camera.position.z = 6;

// Renderer setup with transparency (alpha: true)
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setSize(width, height);
renderer.setPixelRatio(window.devicePixelRatio);
// Important to handle clear background
renderer.setClearColor(0x000000, 0);
container.appendChild(renderer.domElement);

// Lighting setup (smooth global light)
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);

// Directional light to give some shading
const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
directionalLight.position.set(2, 5, 5);
scene.add(directionalLight);

const pointLight = new THREE.PointLight(0x66fcf1, 1, 100);
pointLight.position.set(-2, -2, 2);
scene.add(pointLight);

// Load GLTF Model
const loader = new GLTFLoader();
let botGroup = new THREE.Group();
scene.add(botGroup);

let modelReady = false;

loader.load(
    chatbotUrl,
    (gltf) => {
        const model = gltf.scene;

        // Center the loaded model naturally
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());

        // Scale down the model to perfectly fit vertically/horizontally
        const maxAxis = Math.max(size.x, size.y, size.z);
        model.scale.multiplyScalar(4.0 / maxAxis);

        // Re-calculate after scaling
        box.setFromObject(model);
        box.getCenter(center);

        // Move to origin
        model.position.sub(center);

        botGroup.add(model);
        modelReady = true;

        // Add simple float animation property
        botGroup.position.y = -0.2;
    },
    undefined,
    (error) => {
        console.error('An error happened loading the GLB model:', error);
        // Fallback visually if loading fails
        const geometry = new THREE.BoxGeometry(2, 2, 2);
        const material = new THREE.MeshStandardMaterial({ color: 0x66fcf1 });
        const cube = new THREE.Mesh(geometry, material);
        botGroup.add(cube);
        modelReady = true;
    }
);

// Mouse tracking
let targetRotationX = 0;
let targetRotationY = 0;

// Update tracking data on move
document.addEventListener('mousemove', (event) => {
    const rect = container.getBoundingClientRect();

    // Center of our widget
    const widgetCenterX = rect.left + rect.width / 2;
    const widgetCenterY = rect.top + rect.height / 2;

    // Calculate relative distance from mouse to widget center
    const dx = event.clientX - widgetCenterX;
    const dy = event.clientY - widgetCenterY;

    // Convert distance to rotation map [-1 to 1 based on window stretch]
    const normalizedX = (dx / window.innerWidth) * 2;
    const normalizedY = (dy / window.innerHeight) * 2;

    // Clamping max rotation just like MetaMask (doesn't look backwards)
    targetRotationY = Math.max(Math.min(normalizedX * Math.PI / 2, Math.PI / 2.5), -Math.PI / 2.5);
    // Pitch (looking up/down), reversed sign to feel natural
    targetRotationX = Math.max(Math.min(normalizedY * Math.PI / 4, Math.PI / 4), -Math.PI / 4);
});

// Render Loop
const clock = new THREE.Clock();
let timeCounter = 0;

function animate() {
    requestAnimationFrame(animate);

    const delta = clock.getDelta();
    timeCounter += delta;

    if (modelReady) {
        // Smooth interpolation to target rotations
        botGroup.rotation.y += (targetRotationY - botGroup.rotation.y) * 4 * delta;
        botGroup.rotation.x += (targetRotationX - botGroup.rotation.x) * 4 * delta;

        // Add subtle idle floating effect using Sine waves
        botGroup.position.y = Math.sin(timeCounter * 2) * 0.1;
    }

    renderer.render(scene, camera);
}

animate();

// Handle general resizing
window.addEventListener('resize', () => {
    const newWidth = container.clientWidth;
    const newHeight = container.clientHeight;

    camera.aspect = newWidth / newHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(newWidth, newHeight);
});
