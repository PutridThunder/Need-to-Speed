import * as THREE from 'three';

import { car, wheels, vehicleConfig } from '../vehichle/car.js';

import { asphalt } from '../environment/floor.js';

// physics variables and forces

const velocity = new THREE.Vector3();
const acceleration = new THREE.Vector3();
const netForce = new THREE.Vector3();
const gravityForce = new THREE.Vector3();
const suspensionForce = new THREE.Vector3();
const totalFrictionForce = new THREE.Vector3();

let angularVelocity = 0;
let angularAcceleration = 0;


// direction vectors

const forward = new THREE.Vector3();
const right = new THREE.Vector3();
const down = new THREE.Vector3(0, -1, 0);


// raycaster per wheel

const raycasters = wheels.map(() => new THREE.Raycaster());


// TEMPORARY VECTORS

const origin = new THREE.Vector3();
const contactOffset = new THREE.Vector3();
const contactVelocity = new THREE.Vector3();
const wheelForward = new THREE.Vector3();
const wheelRight = new THREE.Vector3();
const friction = new THREE.Vector3();


// PHYSICS SETTINGS

const MAX_COMPRESSION = 0.35;
const MAX_DROOP = 0.45;

const LONGITUDINAL_STIFFNESS = 10000;
const LATERAL_STIFFNESS = 15000;

const FIXED_TIMESTEP = 1 / 120;

let accumulator = 0;


// raycaster ground detection

function checkGround(wheel) {

    wheel.anchor.getWorldPosition(origin);

    raycasters[wheels.indexOf(wheel)].set(origin, down);
    const raycaster = raycasters[wheels.indexOf(wheel)];

    raycaster.near = 0;
    raycaster.far = vehicleConfig.suspensionRestLength + vehicleConfig.wheelRadius + MAX_DROOP;

    const hits = raycaster.intersectObject(asphalt);

    if (hits.length === 0) {
        wheel.isGrounded = false;
        wheel.normalForce = 0;
        wheel.compression = 0;

        return null;
    }

    wheel.isGrounded = true;
    return hits[0];
}


// suspension physics

function calculateSuspension(wheel, hit, deltaTime) {

    if (!hit) {
        return 0;
    }

    const restLength = vehicleConfig.suspensionRestLength;
    const radius = wheel.radius;

    // Distance from suspension mount to wheel centre
    const suspensionLength = hit.distance - radius;

    // Calculate compression
    wheel.compression = THREE.MathUtils.clamp(
        restLength - suspensionLength,
        0,
        MAX_COMPRESSION
    );

    // Compression velocity
    const compressionVelocity = (wheel.compression - wheel.previousCompression) / deltaTime;

    wheel.previousCompression = wheel.compression;

    // Spring force: F = kx
    const springForce = vehicleConfig.suspensionStiffness * wheel.compression;

    // Damper force: F = cv
    const dampingForce = vehicleConfig.suspensionDamping * compressionVelocity;

    // Total suspension force
    const totalForce = Math.max(0, springForce + dampingForce);

    wheel.normalForce = totalForce;

    // Update visual suspension length
    wheel.anchor.updateMatrixWorld(true);

    wheel.suspensionMesh.position.y = -suspensionLength / 2;

    wheel.suspensionMesh.scale.y =
        suspensionLength / restLength;

    // Position wheel visually
    wheel.steeringPivot.position.y = -suspensionLength;

    return totalForce;
}


// --------------------------------------------------
// 3. TYRE FRICTION
// --------------------------------------------------

function calculateTyreFriction(wheel, hit, deltaTime, engineTorque, brakeInput) {

    if (!hit || wheel.normalForce <= 0) {
        wheel.frictionForce.set(0, 0, 0);
        return;
    }

    // Get vehicle orientation
    forward.set(0, 0, -1).applyQuaternion(car.quaternion);
    right.set(1, 0, 0).applyQuaternion(car.quaternion);

    // Apply steering to front wheels
    const steerAngle = wheel.steeringPivot.rotation.y;

    wheelForward.copy(forward).applyAxisAngle(
        new THREE.Vector3(0, 1, 0),
        steerAngle
    );

    wheelRight.copy(right).applyAxisAngle(
        new THREE.Vector3(0, 1, 0),
        steerAngle
    );

    // Contact point relative to chassis centre
    contactOffset.copy(hit.point).sub(car.position);

    // Velocity at contact point:
    // chassis translation + yaw rotation
    contactVelocity.copy(velocity);

    const yawVelocity = new THREE.Vector3(
        0,
        angularVelocity,
        0
    );

    contactVelocity.add(
        yawVelocity.clone().cross(contactOffset)
    );

    // Longitudinal velocity at the tyre contact point
    const longitudinalVelocity =
        contactVelocity.dot(wheelForward);

    // Lateral velocity at the tyre contact point
    const lateralVelocity =
        contactVelocity.dot(wheelRight);

    // Wheel surface velocity
    const wheelSurfaceVelocity =
        wheel.angularVelocity * wheel.radius;

    // Slip velocity
    const slipVelocity =
        wheelSurfaceVelocity - longitudinalVelocity;

    // Calculate friction forces
    let longitudinalForce =
        slipVelocity * LONGITUDINAL_STIFFNESS;

    let lateralForce =
        -lateralVelocity * LATERAL_STIFFNESS;

    // Maximum available friction
    const frictionCoefficient =
        hit.object.userData.frictionCoeff;

    const maxFriction =
        frictionCoefficient * wheel.normalForce;

    // Friction circle
    const requiredFriction = Math.sqrt(
        longitudinalForce ** 2 +
        lateralForce ** 2
    );

    if (requiredFriction > maxFriction) {

        const scale = maxFriction / requiredFriction;

        longitudinalForce *= scale;
        lateralForce *= scale;
    }

    // Construct world-space friction force
    friction.copy(wheelForward).multiplyScalar(longitudinalForce);

    friction.addScaledVector(wheelRight, lateralForce);

    wheel.frictionForce.copy(friction);

    // Apply opposing friction torque to wheel
    const frictionTorque =
        -longitudinalForce * wheel.radius;

    // Braking torque
    let brakingTorque = 0;

    if (brakeInput) {

        const direction = Math.sign(
            wheel.angularVelocity || longitudinalVelocity
        );

        brakingTorque =
            vehicleConfig.brakeTorque * direction;
    }

    // Wheel angular acceleration
    wheel.angularAcceleration =
        (engineTorque + frictionTorque - brakingTorque) /
        wheel.inertia;

    // Update wheel rotational velocity
    wheel.angularVelocity +=
        wheel.angularAcceleration * deltaTime;

    // Update wheel rotation
    wheel.rotation += wheel.angularVelocity * deltaTime;

    wheel.rotationPivot.rotation.x = wheel.rotation;
}


// --------------------------------------------------
// 4. CHASSIS PHYSICS
// --------------------------------------------------

function physicsStep(deltaTime, controls) {

    // Reset force accumulators
    netForce.set(0, 0, 0);
    totalFrictionForce.set(0, 0, 0);

    let totalTorque = 0;

    // Gravity
    gravityForce.set(
        0,
        -vehicleConfig.chassisMass * vehicleConfig.gravity,
        0
    );

    netForce.add(gravityForce);


    // Steering
    let steering = 0;

    if (controls.a) steering += 1;
    if (controls.d) steering -= 1;

    const steerAngle =
        steering * vehicleConfig.maxSteerAngle;

    // Process each wheel
    for (const wheel of wheels) {

        // Update steering visuals
        if (wheel.steerable) {
            wheel.steeringPivot.rotation.y = steerAngle;
        }

        // Detect ground
        const hit = checkGround(wheel);

        // Calculate suspension
        const normalForce = calculateSuspension(
            wheel,
            hit,
            deltaTime
        );

        // Apply suspension force vertically
        suspensionForce.set(0, normalForce, 0);

        netForce.add(suspensionForce);


        // Engine torque
        let engineTorque = 0;

        if (wheel.driven) {

            if (controls.w) {
                engineTorque = vehicleConfig.engineTorque;
            }

            if (controls.s) {
                engineTorque = -vehicleConfig.engineTorque;
            }
        }

        // Calculate tyre friction and wheel rotation
        calculateTyreFriction(
            wheel,
            hit,
            deltaTime,
            engineTorque,
            controls.shift && wheel.driven
        );

        // Add friction to chassis
        netForce.add(wheel.frictionForce);

        totalFrictionForce.add(wheel.frictionForce);

        // Calculate torque around chassis centre
        if (hit) {

            contactOffset.copy(hit.point).sub(car.position);

            const torque = new THREE.Vector3()
                .crossVectors(contactOffset, wheel.frictionForce);

            totalTorque += torque.y;
        }
    }


    // Chassis acceleration
    acceleration.copy(netForce).divideScalar(
        vehicleConfig.chassisMass
    );

    // Update chassis velocity
    velocity.addScaledVector(acceleration, deltaTime);

    // Update chassis position
    car.position.addScaledVector(velocity, deltaTime);


    // Chassis yaw rotation
    angularAcceleration =
        totalTorque / vehicleConfig.yawInertia;

    angularVelocity +=
        angularAcceleration * deltaTime;

    car.rotation.y += angularVelocity * deltaTime;
}


// --------------------------------------------------
// 5. PUBLIC PHYSICS UPDATE
// --------------------------------------------------

export function updatePhysics(deltaTime, controls) {

    // Prevent excessively large frame times
    deltaTime = Math.min(deltaTime, 0.05);

    accumulator += deltaTime;

    while (accumulator >= FIXED_TIMESTEP) {

        physicsStep(FIXED_TIMESTEP, controls);

        accumulator -= FIXED_TIMESTEP;
    }

}