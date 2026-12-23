import * as THREE from 'three';

class GroundType {
    constructor(frictionCoeff) {

        this.frictionCoeff = frictionCoeff;

        this.geometry = new THREE.PlaneGeometry(100, 1000);

        // Rotate into horizontal XZ plane
        this.geometry.rotateX(-Math.PI / 2);
    }
}

const asphaltType = new GroundType(0.8);

const asphaltMaterial = new THREE.MeshBasicMaterial({color: 'grey', side: THREE.DoubleSide});

export const asphalt = new THREE.Mesh(asphaltType.geometry, asphaltMaterial);

asphalt.position.y = 0;

// Store physical properties on the mesh
asphalt.userData.frictionCoeff = asphaltType.frictionCoeff;