import * as THREE from 'three';

import {car, wheels, directionArrow } from '../vehichle/car.js';

import { asphalt } from '../environment/floor.js';

import { updatePhysics } from '../Physics-calculations/physics.js';


// RENDERER

const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);

document.body.appendChild(renderer.domElement);


// SCENE

const scene = new THREE.Scene();

scene.background = new THREE.Color('lightblue');


// CAMERA

const camera = new THREE.PerspectiveCamera(
    70,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);

camera.position.set(0, 5, 10);
camera.lookAt(0, 0, 0);

car.add(camera);

const maxLeanAngle = 0.25;
const leanSpeed = 4;

let currentLean = 0;

// LIGHTING

const ambientLight = new THREE.AmbientLight(0xffffff, 2);

const directionalLight = new THREE.DirectionalLight(0xffffff, 3);

directionalLight.position.set(5, 10, 5);

scene.add(ambientLight);
scene.add(directionalLight);


// ENVIRONMENT

scene.add(asphalt);

const gridHelper = new THREE.GridHelper(100, 30);

scene.add(gridHelper);


// VEHICLE

scene.add(car);


// DEBUGGING

const velocityArrow = new THREE.ArrowHelper(
    new THREE.Vector3(0, 0, -1),
    car.position,
    0,
    'blue'
);

scene.add(velocityArrow);

// INPUT

const controls = {
    w: false,
    a: false,
    s: false,
    d: false,
    shift: false
};

window.addEventListener('keydown', function(event) {

    const key = event.key.toLowerCase();

    if (key in controls) {
        controls[key] = true;
    }

});

window.addEventListener('keyup', function(event) {

    const key = event.key.toLowerCase();

    if (key in controls) {
        controls[key] = false;
    }

});


// PHYSICS TIMER

let previousTime = performance.now();


// ANIMATION LOOP

function animate() {

    const currentTime = performance.now();

    const deltaTime = (currentTime - previousTime) / 1000;

    previousTime = currentTime;


    // PHYSICS
    updatePhysics(deltaTime, controls);

    let leanDirection = 0;

    if (controls.a) leanDirection = 1;
    if (controls.d) leanDirection = -1;

    const targetLean = leanDirection * maxLeanAngle;

    currentLean = THREE.MathUtils.lerp(
        currentLean,
        targetLean,
        1 - Math.exp(-leanSpeed * deltaTime)
    );

    camera.rotation.z = currentLean / 1.5;

    // DEBUG VELOCITY ARROW
    // This will be exposed through the physics module below.

    renderer.render(scene, camera);

}

renderer.setAnimationLoop(animate);


// WINDOW RESIZING

window.addEventListener('resize', function() {

    camera.aspect = window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(window.innerWidth, window.innerHeight);

});