//all files dedicated to the car object will be in this file

import * as THREE from 'three';

import carModelUrl from 'url:../../assets/sx_180_V2.glb';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';// renderer

export const car = new THREE.Group();
const loader = new GLTFLoader();

// class for chasis, sits on suspension

// part masses (kg)
const chasisMass = 1050;
const suspensionMass = 26;
const wheelMass = 17;

// part forces

const wheelFrictionCoefficient = 0.8;
const suspensionKForce = 3200;

class Chasis {
    constructor(model, mass){
        this.model = model;
        this.mass = mass
    }
}

// class for suspension, sits on wheels

class Suspension {
    constructor(length, suspenionStiffness) {
        this.length = length;
        this.suspenionStiffness = suspenionStiffness;
        this.geometry = new THREE.CylinderGeometry(0.05, 0.05, length, 8);
    }
}

// class for wheels

class Wheel {
    constructor(radius, width, mass, frictioncoeff) {
        this.radius = radius;
        this.width = width;
        this.geometry = new THREE.CylinderGeometry(this.radius, this.radius, this.width, 32);
        this.mass = mass;
        this.frictioncoeff = frictioncoeff;
    }
}

// load the car model and add it to the car group

loader.load(
    carModelUrl,

    function(gltf) {
        const carModel = gltf.scene;

        const chasis = new Chasis(carModel, chasisMass);

        car.add(chasis.model);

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

// materials

// wheel material

export const wheelMaterial = new THREE.MeshBasicMaterial({ color: 'black', wireframe: true });
export const suspensionMaterial = new THREE.MeshBasicMaterial({color: 'green'})
// control arm material

export const controlArmMaterial = new THREE.MeshBasicMaterial({ color: 'red'});

// exports

// export wheels
export const frontLeftWheel = new THREE.Mesh(new Wheel(0.5, 0.2, wheelMass, wheelFrictionCoefficient).geometry, wheelMaterial);
export const frontRightWheel = new THREE.Mesh(new Wheel(0.5, 0.2, wheelMass, wheelFrictionCoefficient).geometry, wheelMaterial);
export const backLeftWheel = new THREE.Mesh(new Wheel(0.5, 0.2, wheelMass, wheelFrictionCoefficient).geometry, wheelMaterial);
export const backRightWheel = new THREE.Mesh(new Wheel(0.5, 0.2, wheelMass, wheelFrictionCoefficient).geometry, wheelMaterial);

// export suspension

export const frontLeftSuspension = new THREE.Mesh(new Suspension(0.5, suspensionKForce).geometry, suspensionMaterial);
export const frontRightSuspension = new THREE.Mesh(new Suspension(0.5, suspensionKForce).geometry, suspensionMaterial);
export const backLeftSuspension = new THREE.Mesh(new Suspension(0.5, suspensionKForce).geometry, suspensionMaterial);
export const backRightSuspension = new THREE.Mesh(new Suspension(0.5, suspensionKForce).geometry, suspensionMaterial);

export const leftControlArm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 1), controlArmMaterial);
export const rightControlArm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 1), controlArmMaterial);


// connecting suspension

car.add(frontLeftSuspension);
car.add(frontRightSuspension);
car.add(backLeftSuspension);
car.add(backRightSuspension);

// connecting control arms
frontLeftSuspension.add(leftControlArm);
frontRightSuspension.add(rightControlArm);

// adding back wheels
backLeftSuspension.add(backLeftWheel);
backRightSuspension.add(backRightWheel);

// adding front wheels
leftControlArm.add(frontLeftWheel);
rightControlArm.add(frontRightWheel);

// positioning
frontLeftSuspension.position.set(-1.2, 0, -1.5);
frontRightSuspension.position.set(1.2, 0, -1.5);
backLeftSuspension.position.set(-1.2, 0, 1.5);
backRightSuspension.position.set(1.2,0, 1.5);


frontLeftWheel.rotateZ(Math.PI / 2); // rotate the wheel to be vertical
frontRightWheel.rotateZ(Math.PI / 2); // rotate the wheel to be vertical

backLeftWheel.rotateZ(Math.PI / 2); // rotate the wheel to be vertical
backRightWheel.rotateZ(Math.PI / 2); // rotate the wheel to be vertical