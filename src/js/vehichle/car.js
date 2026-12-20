//all files dedicated to the car object will be in this file

import * as THREE from 'three';

import carModelUrl from 'url:../../assets/sx_180_V2.glb';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';// renderer

export const car = new THREE.Group();

const loader = new GLTFLoader();

// load the car model and add it to the car group
loader.load(
    carModelUrl,

    function(gltf) {
        const carModel = gltf.scene;
        car.add(carModel);

        // carModel.traverse(function(child) {
        //     if (child.isMesh) {
        //         child.material = new THREE.MeshBasicMaterial({
        //         color: 'red',
        //         wireframe: true
        // });
        //     }
        // });
        carModel.scale.set(0.75, 0.75, 0.75);
        carModel.rotateY(180 * Math.PI / 180); // rotate the car model 180 degrees around the x-axis
    }
);

// car helpers

export const directionArrow = new THREE.ArrowHelper(
    new THREE.Vector3(0,0,-1),  //local -z forward
    new THREE.Vector3(0,0,0),   //center of car
    10,                          //length
    'green',                    //color
);

// class for wheels

class Wheel {
    constructor(radius, width, color, mass) {
        this.radius = radius;
        this.width = width;
        this.color = color;
        this.geometry = new THREE.CylinderGeometry(this.radius, this.radius, this.width, 32);
        this.mass = new Number
    }
}

//class for suspension
const kForce = 30000;

class Suspension{
    constructor(kForce) {
        this.kForce = kForce;
    }
}

const wheelMass = 32; //kg

// wheel material
export const wheelMaterial = new THREE.MeshBasicMaterial({ color: 'black', wireframe: true });

// control arm material
export const controlArmMaterial = new THREE.MeshBasicMaterial({ color: 'red'});

// export wheels
export const frontLeftWheel = new THREE.Mesh(new Wheel(0.5, 0.2, 'black').geometry, wheelMaterial, wheelMass);
export const frontRightWheel = new THREE.Mesh(new Wheel(0.5, 0.2, 'black').geometry, wheelMaterial, wheelMass);
export const backLeftWheel = new THREE.Mesh(new Wheel(0.5, 0.2, 'black').geometry, wheelMaterial, wheelMass);
export const backRightWheel = new THREE.Mesh(new Wheel(0.5, 0.2, 'black').geometry, wheelMaterial, wheelMass);

// export control arms
export const leftControlArm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 1), controlArmMaterial);
export const rightControlArm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 1), controlArmMaterial);


// connecting control arms
car.add(leftControlArm);
car.add(rightControlArm);

// adding back wheels
car.add(backLeftWheel);
car.add(backRightWheel);

// adding front wheels
leftControlArm.add(frontLeftWheel);
rightControlArm.add(frontRightWheel);

// positioning
leftControlArm.position.set(-1.2, 0, -1.5);
rightControlArm.position.set(1.2, 0, -1.5);

frontLeftWheel.rotateZ(Math.PI / 2); // rotate the wheel to be vertical
frontRightWheel.rotateZ(Math.PI / 2); // rotate the wheel to be vertical

backLeftWheel.position.set(-1.2, 0, 1.5);
backLeftWheel.rotateZ(Math.PI / 2); // rotate the wheel to be vertical
backRightWheel.position.set(1.2, 0, 1.5);
backRightWheel.rotateZ(Math.PI / 2); // rotate the wheel to be vertical