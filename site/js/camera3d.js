// camera3d.js — Chase camera with smooth lerp following

import CONFIG from './config.js';
import Util from './utils.js';
import Scene from './scene.js';
import Road from './road.js';

var Camera3D = {
    // Current smoothed position/target
    currentPos: { x: 0, y: CONFIG.cameraHeight, z: 0 },
    currentTarget: { x: 0, y: 0, z: 0 },

    update: function(trackPath, playerZ, playerX, steer, speed, dt) {
        // Get player position on track
        var playerInfo = Road.positionOnTrack(trackPath, playerZ, playerX);
        var pp = playerInfo.position;
        var tan = playerInfo.tangent;
        var right = playerInfo.right;

        // Camera position: behind and above the player
        var idealPos = {
            x: pp.x - tan.x * CONFIG.cameraDistance + right.x * steer * 1.5,
            y: pp.y + CONFIG.cameraHeight,
            z: pp.z - tan.z * CONFIG.cameraDistance + right.z * steer * 1.5
        };

        // Look-at target: ahead of player
        var idealTarget = {
            x: pp.x + tan.x * CONFIG.cameraLookAhead,
            y: pp.y + 1.0,
            z: pp.z + tan.z * CONFIG.cameraLookAhead
        };

        // Smooth lerp
        var lerpFactor = CONFIG.cameraLerp;
        // Faster lerp at higher speeds for responsiveness
        var speedFactor = speed / CONFIG.maxSpeed;
        lerpFactor += speedFactor * 0.04;

        Camera3D.currentPos.x = Util.lerp(Camera3D.currentPos.x, idealPos.x, lerpFactor);
        Camera3D.currentPos.y = Util.lerp(Camera3D.currentPos.y, idealPos.y, lerpFactor);
        Camera3D.currentPos.z = Util.lerp(Camera3D.currentPos.z, idealPos.z, lerpFactor);

        Camera3D.currentTarget.x = Util.lerp(Camera3D.currentTarget.x, idealTarget.x, lerpFactor * 1.2);
        Camera3D.currentTarget.y = Util.lerp(Camera3D.currentTarget.y, idealTarget.y, lerpFactor * 1.2);
        Camera3D.currentTarget.z = Util.lerp(Camera3D.currentTarget.z, idealTarget.z, lerpFactor * 1.2);

        // Apply to Three.js camera
        Scene.camera.position.set(
            Camera3D.currentPos.x,
            Camera3D.currentPos.y,
            Camera3D.currentPos.z
        );
        Scene.camera.lookAt(
            Camera3D.currentTarget.x,
            Camera3D.currentTarget.y,
            Camera3D.currentTarget.z
        );
    },

    // Reset camera to starting position (no lerp)
    reset: function(trackPath) {
        var startInfo = Road.positionOnTrack(trackPath, 0, 0);
        var pp = startInfo.position;
        var tan = startInfo.tangent;

        Camera3D.currentPos.x = pp.x - tan.x * CONFIG.cameraDistance;
        Camera3D.currentPos.y = pp.y + CONFIG.cameraHeight;
        Camera3D.currentPos.z = pp.z - tan.z * CONFIG.cameraDistance;

        Camera3D.currentTarget.x = pp.x + tan.x * CONFIG.cameraLookAhead;
        Camera3D.currentTarget.y = pp.y + 1.0;
        Camera3D.currentTarget.z = pp.z + tan.z * CONFIG.cameraLookAhead;

        Scene.camera.position.set(Camera3D.currentPos.x, Camera3D.currentPos.y, Camera3D.currentPos.z);
        Scene.camera.lookAt(Camera3D.currentTarget.x, Camera3D.currentTarget.y, Camera3D.currentTarget.z);
    }
};

export default Camera3D;
