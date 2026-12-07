//all files dedicated to the car object will be in this file

import * as THREE from 'three';

import carModelUrl from 'url:../assets/sx_180_V2.glb';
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
    constructor(radius, width, color) {
        this.radius = radius;
        this.width = width;
        this.color = color;
        this.geometry = new THREE.CylinderGeometry(this.radius, this.radius, this.width, 32);
    }
}

const frontLeftWheel = new THREE.Mesh(new Wheel(0.5, 0.2, 'black').geometry, new THREE.MeshBasicMaterial({ color: 'black' }));
const frontRightWheel = new THREE.Mesh(new Wheel(0.5, 0.2, 'black').geometry, new THREE.MeshBasicMaterial({ color: 'black' }));
const backLeftWheel = new THREE.Mesh(new Wheel(0.5, 0.2, 'black').geometry, new THREE.MeshBasicMaterial({ color: 'black' }));
const backRightWheel = new THREE.Mesh(new Wheel(0.5, 0.2, 'black').geometry, new THREE.MeshBasicMaterial({ color: 'black' }));

car.add(frontLeftWheel);
car.add(frontRightWheel);
car.add(backLeftWheel);
car.add(backRightWheel);

frontLeftWheel.position.set(-0.75, 0, -1.5);
frontLeftWheel.rotateZ(Math.PI / 2); // rotate the wheel to be vertical
frontRightWheel.position.set(0.75, 0, -1.5);
frontRightWheel.rotateZ(Math.PI / 2); // rotate the wheel to be vertical
backLeftWheel.position.set(-0.75, 0, 1.5);
backLeftWheel.rotateZ(Math.PI / 2); // rotate the wheel to be vertical
backRightWheel.position.set(0.75, 0, 1.5);
backRightWheel.rotateZ(Math.PI / 2); // rotate the wheel to be vertical