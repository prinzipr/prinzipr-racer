// environment3d.js — Trees, buildings, barriers, banners as 3D objects

import * as THREE from 'three';
import CONFIG from './config.js';
import Road from './road.js';
import Scene from './scene.js';

var Environment3D = {
    envGroup: null,

    build: function(segments, trackPath) {
        Environment3D.envGroup = new THREE.Group();

        var halfRoad = CONFIG.trackWidth / 2;
        var curbW = CONFIG.curbWidth;

        for (var i = 0; i < segments.length; i++) {
            var seg = segments[i];
            if (!seg.sprites || seg.sprites.length === 0) continue;

            // Get position on track for this segment
            var gameZ = i * CONFIG.segmentLength;
            var info = Road.positionOnTrack(trackPath, gameZ, 0);
            var center = info.position;
            var right = info.right;
            var tangent = info.tangent;

            for (var s = 0; s < seg.sprites.length; s++) {
                var sprite = seg.sprites[s];
                var offset = sprite.offset;

                // Position in world: offset is in road-widths from center
                var wx = center.x + right.x * offset * halfRoad;
                var wz = center.z + right.z * offset * halfRoad;

                if (sprite.type === 'tree') {
                    Environment3D.addTree(wx, 0, wz, sprite.variant);
                } else if (sprite.type === 'building') {
                    Environment3D.addBuilding(wx, 0, wz, sprite.variant, tangent);
                } else if (sprite.type === 'sign') {
                    Environment3D.addSign(wx, 0, wz, tangent);
                } else if (sprite.type === 'banner') {
                    Environment3D.addBanner(center, right, tangent, halfRoad);
                }
            }
        }

        Scene.scene.add(Environment3D.envGroup);
    },

    addTree: function(x, y, z, variant) {
        var group = new THREE.Group();

        if (variant === 0) {
            // Pine tree — cone + cylinder trunk
            var trunkGeo = new THREE.CylinderGeometry(0.15, 0.2, 2, 6);
            var trunkMat = new THREE.MeshLambertMaterial({ color: 0x5c3a1e });
            var trunk = new THREE.Mesh(trunkGeo, trunkMat);
            trunk.position.y = 1;
            group.add(trunk);

            // Three layers of cone foliage
            var foliageColors = [0x1e5a1a, 0x2d6a24, 0x3a7a30];
            for (var l = 0; l < 3; l++) {
                var coneH = 2.5 - l * 0.5;
                var coneR = 1.2 - l * 0.25;
                var coneGeo = new THREE.ConeGeometry(coneR, coneH, 6);
                var coneMat = new THREE.MeshLambertMaterial({ color: foliageColors[l] });
                var cone = new THREE.Mesh(coneGeo, coneMat);
                cone.position.y = 2.5 + l * 1.2;
                group.add(cone);
            }
        } else if (variant === 1) {
            // Round deciduous tree
            var trunkGeo2 = new THREE.CylinderGeometry(0.12, 0.18, 2.5, 6);
            var trunkMat2 = new THREE.MeshLambertMaterial({ color: 0x7a5030 });
            var trunk2 = new THREE.Mesh(trunkGeo2, trunkMat2);
            trunk2.position.y = 1.25;
            group.add(trunk2);

            var foliageGeo = new THREE.SphereGeometry(1.8, 8, 6);
            var foliageMat = new THREE.MeshLambertMaterial({ color: 0x2a6a24 });
            var foliage = new THREE.Mesh(foliageGeo, foliageMat);
            foliage.position.y = 3.5;
            foliage.scale.set(1, 0.8, 1);
            group.add(foliage);
        } else {
            // Bush
            var bushGeo = new THREE.SphereGeometry(1.0, 6, 5);
            var bushMat = new THREE.MeshLambertMaterial({ color: 0x2a5a22 });
            var bush = new THREE.Mesh(bushGeo, bushMat);
            bush.position.y = 0.8;
            bush.scale.set(1.2, 0.8, 1.2);
            group.add(bush);
        }

        group.position.set(x, y, z);

        // Slight random scale variation
        var s = 0.7 + Math.random() * 0.6;
        group.scale.set(s, s, s);

        Environment3D.envGroup.add(group);
    },

    addBuilding: function(x, y, z, variant, tangent) {
        var group = new THREE.Group();

        if (variant === 0) {
            // Pit building / garage
            var bodyGeo = new THREE.BoxGeometry(6, 4, 3);
            var bodyMat = new THREE.MeshLambertMaterial({ color: 0x667788 });
            var body = new THREE.Mesh(bodyGeo, bodyMat);
            body.position.y = 2;
            group.add(body);

            // Roof
            var roofGeo = new THREE.BoxGeometry(6.5, 0.3, 3.5);
            var roofMat = new THREE.MeshLambertMaterial({ color: 0x556677 });
            var roof = new THREE.Mesh(roofGeo, roofMat);
            roof.position.y = 4.15;
            group.add(roof);

            // Garage doors (dark recesses)
            var doorGeo = new THREE.BoxGeometry(1.5, 2, 0.1);
            var doorMat = new THREE.MeshLambertMaterial({ color: 0x334455 });
            for (var d = 0; d < 3; d++) {
                var door = new THREE.Mesh(doorGeo, doorMat);
                door.position.set(-2 + d * 2, 1.0, 1.55);
                group.add(door);
            }

            // PRINZIP R sign
            var signCanvas = document.createElement('canvas');
            signCanvas.width = 128;
            signCanvas.height = 32;
            var sCtx = signCanvas.getContext('2d');
            sCtx.fillStyle = '#881a23';
            sCtx.fillRect(0, 0, 128, 32);
            sCtx.fillStyle = '#fbf5d9';
            sCtx.font = 'bold 16px monospace';
            sCtx.textAlign = 'center';
            sCtx.fillText('PRINZIP R', 64, 22);
            var signTex = new THREE.CanvasTexture(signCanvas);
            var signMat = new THREE.MeshBasicMaterial({ map: signTex });
            var signMesh = new THREE.Mesh(new THREE.PlaneGeometry(3, 0.8), signMat);
            signMesh.position.set(0, 3.5, 1.56);
            group.add(signMesh);

        } else {
            // Smaller building / tower
            var towerGeo = new THREE.BoxGeometry(3, 5, 3);
            var towerMat = new THREE.MeshLambertMaterial({ color: 0x889999 });
            var tower = new THREE.Mesh(towerGeo, towerMat);
            tower.position.y = 2.5;
            group.add(tower);

            // Red roof accent
            var rRoofGeo = new THREE.BoxGeometry(3.3, 0.4, 3.3);
            var rRoofMat = new THREE.MeshLambertMaterial({ color: 0x881a23 });
            var rRoof = new THREE.Mesh(rRoofGeo, rRoofMat);
            rRoof.position.y = 5.2;
            group.add(rRoof);

            // Windows
            var winGeo = new THREE.BoxGeometry(0.8, 0.8, 0.1);
            var winMat = new THREE.MeshLambertMaterial({ color: 0xaaccdd });
            for (var w = 0; w < 2; w++) {
                var win = new THREE.Mesh(winGeo, winMat);
                win.position.set(-0.6 + w * 1.2, 3.5, 1.55);
                group.add(win);
            }
        }

        group.position.set(x, y, z);

        // Rotate building to face the approaching player
        if (tangent) {
            group.rotation.y = Math.atan2(tangent.x, tangent.z) + Math.PI;
        }

        Environment3D.envGroup.add(group);
    },

    addSign: function(x, y, z, tangent) {
        var group = new THREE.Group();

        // Post
        var postGeo = new THREE.CylinderGeometry(0.08, 0.08, 3, 6);
        var postMat = new THREE.MeshLambertMaterial({ color: 0x888888 });
        var post = new THREE.Mesh(postGeo, postMat);
        post.position.y = 1.5;
        group.add(post);

        // Sign face
        var signCanvas = document.createElement('canvas');
        signCanvas.width = 64;
        signCanvas.height = 64;
        var ctx = signCanvas.getContext('2d');
        ctx.fillStyle = '#881a23';
        ctx.fillRect(0, 0, 64, 64);
        ctx.strokeStyle = '#fbf5d9';
        ctx.lineWidth = 4;
        ctx.strokeRect(4, 4, 56, 56);
        ctx.fillStyle = '#fbf5d9';
        ctx.font = 'bold 24px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('PR', 32, 42);

        var signTex = new THREE.CanvasTexture(signCanvas);
        var signMat = new THREE.MeshBasicMaterial({ map: signTex });
        var signMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), signMat);
        signMesh.position.y = 3.2;
        group.add(signMesh);

        group.position.set(x, y, z);
        if (tangent) {
            // Add Math.PI so sign text faces the approaching player
            group.rotation.y = Math.atan2(tangent.x, tangent.z) + Math.PI;
        }

        Environment3D.envGroup.add(group);
    },

    addBanner: function(center, right, tangent, halfRoad) {
        var group = new THREE.Group();

        // Two posts spanning the road
        var postGeo = new THREE.CylinderGeometry(0.12, 0.12, 6, 6);
        var postMat = new THREE.MeshLambertMaterial({ color: 0x666666 });

        var leftPost = new THREE.Mesh(postGeo, postMat);
        leftPost.position.set(-halfRoad - 1, 3, 0);
        group.add(leftPost);

        var rightPost = new THREE.Mesh(postGeo, postMat);
        rightPost.position.set(halfRoad + 1, 3, 0);
        group.add(rightPost);

        // Horizontal beam
        var beamGeo = new THREE.BoxGeometry(halfRoad * 2 + 3, 0.15, 0.15);
        var beamMat = new THREE.MeshLambertMaterial({ color: 0x666666 });
        var beam = new THREE.Mesh(beamGeo, beamMat);
        beam.position.y = 5.5;
        group.add(beam);

        // Banner texture
        var bannerCanvas = document.createElement('canvas');
        bannerCanvas.width = 256;
        bannerCanvas.height = 64;
        var bCtx = bannerCanvas.getContext('2d');
        bCtx.fillStyle = '#881a23';
        bCtx.fillRect(0, 0, 256, 64);
        bCtx.fillStyle = '#fbf5d9';
        bCtx.fillRect(0, 0, 256, 4);
        bCtx.fillRect(0, 60, 256, 4);
        bCtx.font = 'bold 30px monospace';
        bCtx.textAlign = 'center';
        bCtx.fillText('PRINZIP R', 128, 44);

        var bannerTex = new THREE.CanvasTexture(bannerCanvas);
        var bannerMat = new THREE.MeshBasicMaterial({ map: bannerTex, side: THREE.DoubleSide });
        var bannerMesh = new THREE.Mesh(new THREE.PlaneGeometry(halfRoad * 2 + 2, 2), bannerMat);
        bannerMesh.position.y = 5.0;
        group.add(bannerMesh);

        // Position and orient at track center
        // Add Math.PI so the text faces the approaching player (camera is behind)
        group.position.set(center.x, 0, center.z);
        group.rotation.y = Math.atan2(tangent.x, tangent.z) + Math.PI;

        Environment3D.envGroup.add(group);
    },

    cleanup: function() {
        if (Environment3D.envGroup) {
            Scene.scene.remove(Environment3D.envGroup);
            Environment3D.envGroup = null;
        }
    }
};

export default Environment3D;
