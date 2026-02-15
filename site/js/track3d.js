// track3d.js — Build 3D track mesh from road segments (linear stage)

import * as THREE from 'three';
import CONFIG from './config.js';
import Road from './road.js';
import Scene from './scene.js';

var Track3D = {
    trackGroup: null,
    trackPath: null,    // Array of {x,y,z} control points

    build: function(segments) {
        // Generate the 3D path from segment curves
        Track3D.trackPath = Road.toThreePath(segments);

        // Create a group for all track geometry
        Track3D.trackGroup = new THREE.Group();

        var path = Track3D.trackPath;
        var halfRoad = CONFIG.trackWidth / 2;
        var curbW = CONFIG.curbWidth;

        // Build road surface, curbs as one long strip mesh per type
        var roadVerts = [];
        var roadIndices = [];
        var roadColors = [];

        var curbLVerts = [], curbRVerts = [];
        var curbLIdx = [], curbRIdx = [];
        var curbLColors = [], curbRColors = [];

        // Linear track: iterate from 0 to length-2 (pairs of adjacent points)
        for (var i = 0; i < path.length - 1; i++) {
            var p0 = path[i];
            var p1 = path[i + 1];

            // Direction along track
            var dx = p1.x - p0.x;
            var dz = p1.z - p0.z;
            var len = Math.sqrt(dx * dx + dz * dz);
            if (len === 0) continue;
            var nx = -dz / len; // perpendicular (right)
            var nz = dx / len;

            // Next segment perpendicular (for smooth joins)
            var nx1, nz1;
            if (i + 2 < path.length) {
                var p2 = path[i + 2];
                var dx1 = p2.x - p1.x;
                var dz1 = p2.z - p1.z;
                var len1 = Math.sqrt(dx1 * dx1 + dz1 * dz1);
                if (len1 > 0) {
                    nx1 = -dz1 / len1;
                    nz1 = dx1 / len1;
                } else {
                    nx1 = nx;
                    nz1 = nz;
                }
            } else {
                nx1 = nx;
                nz1 = nz;
            }

            var vi = roadVerts.length / 3;

            // Alternating segment colors
            var isAlt = (Math.floor(i / 3) % 2 === 0);
            var isStart = (i < 5);
            var isFinish = (i >= path.length - 15 && i < path.length - 5);
            var roadR, roadG, roadB;

            if (isStart || isFinish) {
                if (i % 2 === 0) { roadR = 1; roadG = 1; roadB = 1; }
                else { roadR = 0.8; roadG = 0.13; roadB = 0.2; }
            } else if (isAlt) {
                roadR = 0.4; roadG = 0.42; roadB = 0.45;
            } else {
                roadR = 0.345; roadG = 0.365; roadB = 0.39;
            }

            // Road quad: 4 vertices (left-near, right-near, left-far, right-far)
            roadVerts.push(p0.x - nx * halfRoad, 0.01, p0.z - nz * halfRoad);
            roadVerts.push(p0.x + nx * halfRoad, 0.01, p0.z + nz * halfRoad);
            roadVerts.push(p1.x - nx1 * halfRoad, 0.01, p1.z - nz1 * halfRoad);
            roadVerts.push(p1.x + nx1 * halfRoad, 0.01, p1.z + nz1 * halfRoad);

            // Two triangles
            roadIndices.push(vi, vi + 1, vi + 2);
            roadIndices.push(vi + 1, vi + 3, vi + 2);

            for (var vc = 0; vc < 4; vc++) {
                roadColors.push(roadR, roadG, roadB);
            }

            // Curb strips — left side
            var cvi = curbLVerts.length / 3;
            var curbColor = (i % 2 === 0) ? [0.8, 0.13, 0.2] : [1, 1, 1];

            curbLVerts.push(p0.x - nx * (halfRoad + curbW), 0.02, p0.z - nz * (halfRoad + curbW));
            curbLVerts.push(p0.x - nx * halfRoad, 0.02, p0.z - nz * halfRoad);
            curbLVerts.push(p1.x - nx1 * (halfRoad + curbW), 0.02, p1.z - nz1 * (halfRoad + curbW));
            curbLVerts.push(p1.x - nx1 * halfRoad, 0.02, p1.z - nz1 * halfRoad);
            curbLIdx.push(cvi, cvi + 1, cvi + 2, cvi + 1, cvi + 3, cvi + 2);
            for (var cc = 0; cc < 4; cc++) curbLColors.push(curbColor[0], curbColor[1], curbColor[2]);

            // Curb strips — right side
            cvi = curbRVerts.length / 3;
            curbRVerts.push(p0.x + nx * halfRoad, 0.02, p0.z + nz * halfRoad);
            curbRVerts.push(p0.x + nx * (halfRoad + curbW), 0.02, p0.z + nz * (halfRoad + curbW));
            curbRVerts.push(p1.x + nx1 * halfRoad, 0.02, p1.z + nz1 * halfRoad);
            curbRVerts.push(p1.x + nx1 * (halfRoad + curbW), 0.02, p1.z + nz1 * (halfRoad + curbW));
            curbRIdx.push(cvi, cvi + 1, cvi + 2, cvi + 1, cvi + 3, cvi + 2);
            for (var cc2 = 0; cc2 < 4; cc2++) curbRColors.push(curbColor[0], curbColor[1], curbColor[2]);
        }

        // Create road mesh
        var roadGeo = new THREE.BufferGeometry();
        roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(roadVerts, 3));
        roadGeo.setAttribute('color', new THREE.Float32BufferAttribute(roadColors, 3));
        roadGeo.setIndex(roadIndices);
        roadGeo.computeVertexNormals();
        var roadMat = new THREE.MeshLambertMaterial({ vertexColors: true });
        var roadMesh = new THREE.Mesh(roadGeo, roadMat);
        Track3D.trackGroup.add(roadMesh);

        // Create curb meshes
        Track3D.addCurbMesh(curbLVerts, curbLIdx, curbLColors);
        Track3D.addCurbMesh(curbRVerts, curbRIdx, curbRColors);

        // Lane markings — dashed white lines
        Track3D.addLaneMarkings();

        Scene.scene.add(Track3D.trackGroup);
    },

    addCurbMesh: function(verts, indices, colors) {
        var geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
        geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
        geo.setIndex(indices);
        geo.computeVertexNormals();
        var mat = new THREE.MeshLambertMaterial({ vertexColors: true });
        Track3D.trackGroup.add(new THREE.Mesh(geo, mat));
    },

    addLaneMarkings: function() {
        var path = Track3D.trackPath;
        var halfRoad = CONFIG.trackWidth / 2;
        var lanes = CONFIG.lanes;

        // Build lane dashes as a single merged geometry for performance
        var verts = [];
        var indices = [];

        for (var i = 0; i < path.length - 1; i += 3) {
            if (i < 5) continue; // skip start zone

            var p0 = path[i];
            var p1 = path[Math.min(i + 1, path.length - 1)];
            var dx = p1.x - p0.x;
            var dz = p1.z - p0.z;
            var len = Math.sqrt(dx * dx + dz * dz);
            if (len === 0) continue;

            // Forward and right vectors
            var fx = dx / len;
            var fz = dz / len;
            var nx = -fz;  // perpendicular right
            var nz = fx;

            for (var lane = 1; lane < lanes; lane++) {
                var frac = (lane / lanes) * 2 - 1;
                var cx = p0.x + nx * halfRoad * frac;
                var cz = p0.z + nz * halfRoad * frac;

                // Dash quad
                var hw = 0.075;
                var hl = 0.4;
                var vi = verts.length / 3;

                verts.push(cx - nx * hw - fx * hl, 0.03, cz - nz * hw - fz * hl);
                verts.push(cx + nx * hw - fx * hl, 0.03, cz + nz * hw - fz * hl);
                verts.push(cx + nx * hw + fx * hl, 0.03, cz + nz * hw + fz * hl);
                verts.push(cx - nx * hw + fx * hl, 0.03, cz - nz * hw + fz * hl);

                indices.push(vi, vi + 1, vi + 2, vi, vi + 2, vi + 3);
            }
        }

        if (verts.length > 0) {
            var geo = new THREE.BufferGeometry();
            geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
            geo.setIndex(indices);
            geo.computeVertexNormals();
            var mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
            Track3D.trackGroup.add(new THREE.Mesh(geo, mat));
        }
    },

    cleanup: function() {
        if (Track3D.trackGroup) {
            Scene.scene.remove(Track3D.trackGroup);
            Track3D.trackGroup = null;
        }
    }
};

export default Track3D;
