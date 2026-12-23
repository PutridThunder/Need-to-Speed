import * as THREE from 'three';

import carModelUrl from 'url:../../assets/sx_180_V2.glb';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export const car = new THREE.Group();

const loader = new GLTFLoader();

// vhehichle configuration

export const vehicleConfig = {
    chassisMass: 1050,
    yawInertia: 1300,

    gravity: 9.81,

    wheelRadius: 0.5,
    wheelMass: 17,

    suspensionRestLength: 0.5,
    suspensionStiffness: 32000,
    suspensionDamping: 2500,

    frictionCoeff: 0.9,

    engineTorque: 450,
    brakeTorque: 1000,

    maxSteerAngle: 0.5
};

// wheel calss

class Wheel {

    constructor(name, x, z, driven, steerable) {

        this.name = name; // name of wheel

        this.mass = vehicleConfig.wheelMass;
        this.radius = vehicleConfig.wheelRadius;

        // Approximate solid-cylinder rotational inertia (1/2 mR^2)
        this.inertia = 0.5 * this.mass * this.radius ** 2;

        this.driven = driven; // which wheels are powered

        this.steerable = steerable; // can we steer this wheel

        // Rotational state
        this.angularVelocity = 0;
        this.angularAcceleration = 0;
        this.rotation = 0;

        // wheel Suspension state
        this.compression = 0;
        this.previousCompression = 0;
        this.normalForce = 0;

        // ground contact state

        this.isGrounded = false;
        this.frictionForce = new THREE.Vector3();

        // Physical attachment position
        this.position = new THREE.Vector3(x, 0, z);

        // VISUAL COMPONENTS

        this.anchor = new THREE.Object3D();
        this.anchor.position.copy(this.position);

        // Suspension visual
        this.suspensionMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, vehicleConfig.suspensionRestLength, 8),new THREE.MeshBasicMaterial({ color: 'green' }));

        this.suspensionMesh.position.y = -vehicleConfig.suspensionRestLength / 2;

        this.anchor.add(this.suspensionMesh);

        // Steering pivot
        this.steeringPivot = new THREE.Group();
        this.anchor.add(this.steeringPivot);

        // Wheel rotation pivot
        this.rotationPivot = new THREE.Group();
        this.steeringPivot.add(this.rotationPivot);

        // Wheel mesh
        this.mesh = new THREE.Mesh(
            new THREE.CylinderGeometry(this.radius, this.radius, 0.2, 32),
            new THREE.MeshBasicMaterial({ color: 'black', wireframe: true })
        );

        // Wheel axle along X
        this.mesh.rotation.z = Math.PI / 2;

        this.rotationPivot.add(this.mesh);

        car.add(this.anchor);
    }
}

// CREATE FOUR WHEELS

export const wheels = [

    // Front wheels: steering, not driven
    new Wheel('frontLeft', -1.2, -1.5, true, true),
    new Wheel('frontRight', 1.2, -1.5, true, true),

    // Rear wheels: driven
    new Wheel('backLeft', -1.2, 1.5, true, false),
    new Wheel('backRight', 1.2, 1.5, true, false)

];

// LOAD VISUAL CAR MODEL

loader.load(carModelUrl, function(gltf) {

    const carModel = gltf.scene;

    carModel.scale.set(0.75, 0.75, 0.75);
    carModel.rotation.y = Math.PI;

    car.add(carModel);

});

// DIRECTION HELPER

export const directionArrow = new THREE.ArrowHelper(
    new THREE.Vector3(0, 0, -1),
    new THREE.Vector3(0, 0, 0),
    5,
    'green'
);

car.add(directionArrow);

// Initial vehicle position
car.position.set(0, 1, 0);