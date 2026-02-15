// main.js — Bootstrap: setup dual canvas, init game, start loop (ES module)

import CONFIG from './config.js';
import Scene from './scene.js';
import HUD from './hud.js';
import Game from './game.js';

(function() {
    var webglCanvas = document.getElementById('game3d');
    var hudCanvas = document.getElementById('hud');

    // Prevent default touch behaviors (scroll, zoom)
    document.addEventListener('touchmove', function(e) { e.preventDefault(); }, { passive: false });

    // Initialize game (sets up Three.js scene, track, cars, environment, HUD)
    Game.init(webglCanvas, hudCanvas);

    // Handle resize
    function resize() {
        var dims = Scene.resize();
        HUD.resize(dims.width, dims.height);

        // Also reposition both canvases
        webglCanvas.style.width = dims.width + 'px';
        webglCanvas.style.height = dims.height + 'px';
    }
    resize();
    window.addEventListener('resize', resize);

    // Main loop
    var lastTime = 0;
    function loop(timestamp) {
        var dt = Math.min((timestamp - lastTime) / 1000, 0.1);
        lastTime = timestamp;

        Game.update(dt);
        Game.render();

        requestAnimationFrame(loop);
    }

    requestAnimationFrame(function(timestamp) {
        lastTime = timestamp;
        requestAnimationFrame(loop);
    });
})();
