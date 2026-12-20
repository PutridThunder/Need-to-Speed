import * as THREE from 'three';

import {car, directionArrow, frontLeftWheel, frontRightWheel, backLeftWheel, backRightWheel, leftControlArm, rightControlArm, suspensionMaterial, backLeftSuspension, backRightSuspension, frontLeftSuspension, frontRightSuspension} from '../vehichle/car.js';

const renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// scene
const scene = new THREE.Scene();

// camera
const camera = new THREE.PerspectiveCamera(
    70,                                     // FOV
    window.innerWidth / window.innerHeight, // aspect ratio
    0.1,                                    // close clipping distance
    1000                                    // far clipping distance
);

camera.position.set(0, 20, 10);  // NOTE: set position to (0, 5, 10) when finnished testing
camera.lookAt(0, 0, 0);

// scene items

// floor
const floorGeometry = new THREE.PlaneGeometry(50,50);
const floorMaterial = new THREE.MeshBasicMaterial({color:'grey'});
const floor = new THREE.Mesh(floorGeometry,floorMaterial);

// helpers
const gridHelper = new THREE.GridHelper(100, 30);

const velocityArrow = new THREE.ArrowHelper(
    new THREE.Vector3(0, 0, -1),
    car.position,
    0,
    'blue',
    2,3
);

// add helpers
scene.add(gridHelper);

// lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 2);
const directionalLight = new THREE.DirectionalLight(0xffffff, 3);
directionalLight.position.set(5, 10, 5);

// add lights
scene.add(ambientLight);
scene.add(directionalLight);

// add objects


scene.add(car);

// load car model
// const loader = new GLTFLoader();

// console.log('Starting GLB request...');

// loader.load(
//     carModelUrl,

//     function(gltf) {
//         const carModel = gltf.scene;
//         car.add(carModel);

//         carModel.traverse(function(child) {
//             if (child.isMesh) {
//                 child.material = new THREE.MeshBasicMaterial({
//                 color: 'red',
//                 wireframe: true
//         });
//             }
//         });
//         carModel.scale.set(0.75, 0.75, 0.75);

//     }
// );

scene.add(floor);
scene.add(velocityArrow);

car.add(camera);
car.add(directionArrow);

// scene object translations
floor.rotateX(-Math.PI / 2);
floor.translateZ(-0.5)

// keybinds
const controls = {
    w: false, // is the w key pressed/ held
    a: false,
    s: false,
    d: false,
    shift: false
}

// variables

const timer = new THREE.Timer();

const velocity = new THREE.Vector3();
const direction = new THREE.Vector3();
const rightRotation = new THREE.Vector3();

const acceleration = 20;
const dampening = 0.5;        // slows acceleration when approaching max
const maxSpeed = 200;

const rotateSpeed = 2;    // rad/sec

const targetLean = 0;
let currentLean = 0;

const maxLeanAngle = 0.25;
const leanSpeed = 1;        // how quickly the car leans

const handbrakeRotation = 1.2; // rad/sec when handbrake is applied
const driftSpeedThreshold = 3;

const maxturnAngle = 0.5; // maximum turn angle in radians
// event listeners 

// is key pressed down
window.addEventListener('keydown',function(event){
    if (event.repeat) return;

    const key = event.key.toLocaleLowerCase();
    if(key in controls){
        controls[key] = true;
    }
});

// is key unpressed
window.addEventListener('keyup',function(event){
    if (event.repeat) return;

    const key = event.key.toLocaleLowerCase();
    if(key in controls){
        controls[key] = false;
    }
});

// functions
function movementLogic(){
    timer.update();
    const deltaTime = timer.getDelta();

    const forwardSpeed = velocity.dot(direction);
    let leanDirection = 0;
    
    if (Math.abs(forwardSpeed) > 0.1){
        const reverseSign = forwardSpeed >= 0? 1: -1;

        const SpeedFactor = Math.min(Math.abs(forwardSpeed) / 10, 1);
        const turn = rotateSpeed * deltaTime * reverseSign * SpeedFactor;
        
        if (controls.a){
            car.rotateY(turn);
            leanDirection = 1;
            leftControlArm.rotateY(turn);
            rightControlArm.rotateY(turn);
        };
        if (controls.d) {
            car.rotateY(-turn);
            leanDirection = -1;
            leftControlArm.rotateY(-turn);
            rightControlArm.rotateY(-turn);
        }
    }
    
    direction.set(0, 0, -1).applyQuaternion(car.quaternion); // updates forward vector to match car's rotation
    rightRotation.set(1, 0, 0).applyQuaternion(car.quaternion);

    if (controls.w){
        velocity.addScaledVector(direction, acceleration * deltaTime);
    };
    if (controls.s){
        velocity.addScaledVector(direction, (-acceleration / 1.5) * deltaTime);
    };

    const lateralSpeed = velocity.dot(rightRotation);

    const normalGrip = 8.0;
    const handbrakeGrip = 1.0;

    const grip = controls.shift ? handbrakeGrip : normalGrip;

    const lateralFriction = lateralSpeed * (1 - Math.exp(-normalGrip * deltaTime));

    velocity.addScaledVector(rightRotation, -lateralFriction);

    // 6. Forward drag & speed cap
    velocity.multiplyScalar(Math.exp(-dampening * deltaTime));
    velocity.clampLength(0, maxSpeed);

    car.position.addScaledVector(velocity, deltaTime);
    
    if (controls.shift && Math.abs(forwardSpeed) > driftSpeedThreshold) {

        const reverseSign = forwardSpeed >= 0 ? 1 : -1;

        const speedFactor = Math.min(Math.abs(forwardSpeed) / 20, 1);

        if (controls.a) {
            car.rotateY(handbrakeRotation * deltaTime * speedFactor * reverseSign);
        }

        if (controls.d) {
            car.rotateY(-handbrakeRotation * deltaTime * speedFactor * reverseSign);
        }
    }

    // 7. Update debug arrow
    const speed = velocity.length();
    if (speed > 0.01) {
        velocityArrow.setDirection(velocity.clone().normalize());
        velocityArrow.setLength(speed * 0.5);
    } else {
        velocityArrow.setLength(0);
    }

    const targetLean = leanDirection * maxLeanAngle;
    currentLean = THREE.MathUtils.lerp(
        currentLean,
        targetLean,
        1 - Math.exp(-leanSpeed * deltaTime)
    );
    camera.rotation.z = currentLean/1.5;

    frontLeftWheel.rotation.x = speed/maxSpeed * acceleration * Math.PI;
    frontRightWheel.rotation.x = speed/maxSpeed * acceleration * Math.PI;
    backLeftWheel.rotation.x = speed/maxSpeed * acceleration * Math.PI;
    backRightWheel.rotation.x = speed/maxSpeed * acceleration * Math.PI;
}

function animate(){
    
    movementLogic();

    renderer.render(scene, camera);
}

renderer.setAnimationLoop(animate)