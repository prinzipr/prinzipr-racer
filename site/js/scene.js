// scene.js — Three.js scene, renderer, lights, fog, sky

import * as THREE from 'three';
import CONFIG from './config.js';

var Scene = {
    renderer: null,
    scene: null,
    camera: null,

    init: function(canvas) {
        // Renderer
        Scene.renderer = new THREE.WebGLRenderer({
            canvas: canvas,
            antialias: true,
            alpha: false
        });
        Scene.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        Scene.renderer.setClearColor(0x88ccff);

        // Scene
        Scene.scene = new THREE.Scene();

        // Fog — forward visibility on a long linear track
        Scene.scene.fog = new THREE.Fog(0x88ccff, 30, 150);

        // Camera
        Scene.camera = new THREE.PerspectiveCamera(
            CONFIG.cameraFov,
            CONFIG.width / CONFIG.height,
            0.5,
            200
        );

        // Lighting
        // Hemisphere: sky blue above, ground green below
        var hemiLight = new THREE.HemisphereLight(0x88bbee, 0x446633, 0.7);
        Scene.scene.add(hemiLight);

        // Directional sun — afternoon angle
        var dirLight = new THREE.DirectionalLight(0xffeedd, 1.2);
        dirLight.position.set(30, 50, 20);
        Scene.scene.add(dirLight);

        // Ambient fill
        var ambLight = new THREE.AmbientLight(0x444466, 0.3);
        Scene.scene.add(ambLight);

        // Ground plane (very large for linear track)
        var groundGeo = new THREE.PlaneGeometry(8000, 8000);
        var groundMat = new THREE.MeshLambertMaterial({ color: 0x3a7a2e });
        var ground = new THREE.Mesh(groundGeo, groundMat);
        ground.rotation.x = -Math.PI / 2;
        ground.position.y = -0.1;
        Scene.scene.add(ground);

        // Sky dome — simple large sphere with gradient
        Scene.createSky();

        Scene.resize();
    },

    createSky: function() {
        // Large inverted sphere with sky gradient
        var skyGeo = new THREE.SphereGeometry(2000, 16, 16);
        var skyCanvas = document.createElement('canvas');
        skyCanvas.width = 256;
        skyCanvas.height = 256;
        var ctx = skyCanvas.getContext('2d');

        var grad = ctx.createLinearGradient(0, 0, 0, 256);
        grad.addColorStop(0, '#2266bb');
        grad.addColorStop(0.4, '#3388dd');
        grad.addColorStop(0.7, '#88ccff');
        grad.addColorStop(1.0, '#aaddee');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 256, 256);

        // Clouds
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        var clouds = [[40, 100, 50, 15], [120, 80, 70, 20], [200, 110, 45, 12], [80, 130, 60, 16]];
        for (var i = 0; i < clouds.length; i++) {
            ctx.beginPath();
            ctx.ellipse(clouds[i][0], clouds[i][1], clouds[i][2], clouds[i][3], 0, 0, Math.PI * 2);
            ctx.fill();
        }

        var skyTex = new THREE.CanvasTexture(skyCanvas);
        var skyMat = new THREE.MeshBasicMaterial({
            map: skyTex,
            side: THREE.BackSide,
            fog: false
        });
        var sky = new THREE.Mesh(skyGeo, skyMat);
        Scene.scene.add(sky);
    },

    resize: function() {
        var windowW = window.innerWidth;
        var windowH = window.innerHeight;
        var gameRatio = CONFIG.width / CONFIG.height;
        var windowRatio = windowW / windowH;

        var displayW, displayH;
        if (windowRatio < gameRatio) {
            displayW = windowW;
            displayH = windowW / gameRatio;
        } else {
            displayH = windowH;
            displayW = windowH * gameRatio;
        }

        Scene.renderer.setSize(displayW, displayH);
        Scene.camera.aspect = gameRatio;
        Scene.camera.updateProjectionMatrix();

        return { width: displayW, height: displayH };
    },

    render: function() {
        Scene.renderer.render(Scene.scene, Scene.camera);
    }
};

export default Scene;
