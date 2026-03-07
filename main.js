import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import chatbotUrl from './chatbot.glb?url';


const container = document.getElementById('chatbot-container');
const width = container.clientWidth;
const height = container.clientHeight;


const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
camera.position.z = 6;


const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setSize(width, height);
renderer.setPixelRatio(window.devicePixelRatio);


renderer.setClearColor(0x000000, 0);
container.appendChild(renderer.domElement);

const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);


const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
directionalLight.position.set(2, 5, 5);
scene.add(directionalLight);

const pointLight = new THREE.PointLight(0x66fcf1, 1, 100);
pointLight.position.set(-2, -2, 2);
scene.add(pointLight);


const loader = new GLTFLoader();
let botGroup = new THREE.Group();
scene.add(botGroup);

let modelReady = false;

loader.load(
    chatbotUrl,
    (gltf) => {
        const model = gltf.scene;

      
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());

       
        const maxAxis = Math.max(size.x, size.y, size.z);
        model.scale.multiplyScalar(4.0 / maxAxis);

     
        box.setFromObject(model);
        box.getCenter(center);

      
        model.position.sub(center);

        botGroup.add(model);
        modelReady = true;

      
        botGroup.position.y = -0.2;
    },
    undefined,
    (error) => {
        console.error('An error happened loading the GLB model:', error);
       
        const geometry = new THREE.BoxGeometry(2, 2, 2);
        const material = new THREE.MeshStandardMaterial({ color: 0x66fcf1 });
        const cube = new THREE.Mesh(geometry, material);
        botGroup.add(cube);
        modelReady = true;
    }
);


let targetRotationX = 0;
let targetRotationY = 0;


document.addEventListener('mousemove', (event) => {
    const rect = container.getBoundingClientRect();

    
    const widgetCenterX = rect.left + rect.width / 2;
    const widgetCenterY = rect.top + rect.height / 2;

    
    const dx = event.clientX - widgetCenterX;
    const dy = event.clientY - widgetCenterY;

   
    const normalizedX = (dx / window.innerWidth) * 2;
    const normalizedY = (dy / window.innerHeight) * 2;

   
    targetRotationY = Math.max(Math.min(normalizedX * Math.PI / 2, Math.PI / 2.5), -Math.PI / 2.5);
 
    targetRotationX = Math.max(Math.min(normalizedY * Math.PI / 4, Math.PI / 4), -Math.PI / 4);
});

const clock = new THREE.Clock();
let timeCounter = 0;

function animate() {
    requestAnimationFrame(animate);

    const delta = clock.getDelta();
    timeCounter += delta;

    if (modelReady) {
        botGroup.rotation.y += (targetRotationY - botGroup.rotation.y) * 4 * delta;
        botGroup.rotation.x += (targetRotationX - botGroup.rotation.x) * 4 * delta;

     
        botGroup.position.y = Math.sin(timeCounter * 2) * 0.1;
    }

    renderer.render(scene, camera);
}

animate();


window.addEventListener('resize', () => {
    const newWidth = container.clientWidth;
    const newHeight = container.clientHeight;

    camera.aspect = newWidth / newHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(newWidth, newHeight);
});
