// game.js — Game loop, state machine, physics, input handling (ES module)

import CONFIG from './config.js';
import Util from './utils.js';
import Road from './road.js';
import Scene from './scene.js';
import Camera3D from './camera3d.js';
import Track3D from './track3d.js';
import Car3D from './car3d.js';
import Environment3D from './environment3d.js';
import HUD from './hud.js';
import Audio from './audio.js';

var Game = {
    // Game state
    state: 'TITLE',
    segments: [],
    frame: 0,

    // Player
    playerX: 0,
    playerZ: 0,
    speed: 0,
    steer: 0,
    raceTime: 0,
    position: 8,

    // Countdown
    countdownTimer: 0,
    countdownValue: 3,

    // Crash recovery (tree collision)
    crashed: false,
    crashTimer: 0,

    // Stuck recovery (off-road at zero speed for too long)
    stuckTimer: 0,

    // AI cars
    aiCars: [],

    // Input
    input: {
        left: false,
        right: false,
        up: false,
        down: false
    },

    // HUD canvas reference
    hudCanvas: null,

    init: function(webglCanvas, hudCanvas) {
        Game.hudCanvas = hudCanvas;

        // Init Three.js scene
        Scene.init(webglCanvas);

        // Init HUD overlay
        HUD.init(hudCanvas);

        // Build track
        Game.segments = Road.buildTrack();

        // Build 3D track mesh
        Track3D.build(Game.segments);

        // Create cars
        Car3D.createPlayerCar();
        Car3D.createAICars(CONFIG.aiCarCount);

        // Build environment
        Environment3D.build(Game.segments, Track3D.trackPath);

        // Setup AI
        Game.setupAI();

        // Reset camera
        Camera3D.reset(Track3D.trackPath);

        // Bind input
        hudCanvas.style.pointerEvents = 'auto';
        Game.bindInput(hudCanvas);
    },

    setupAI: function() {
        Game.aiCars = [];

        // Grid start: AI cars line up just ahead of player in rows of 2
        for (var i = 0; i < CONFIG.aiCarCount; i++) {
            var row = Math.floor(i / 2);
            var col = (i % 2);
            var startZ = 800 + row * 600;
            var offset = (col === 0 ? -0.3 : 0.3) + (Math.random() - 0.5) * 0.1;

            Game.aiCars.push({
                z: startZ,
                offset: offset,
                speed: CONFIG.maxSpeed * (CONFIG.aiMinSpeed + Math.random() * (CONFIG.aiMaxSpeed - CONFIG.aiMinSpeed)),
                swerveTimer: Math.random() * Math.PI * 2,
                finished: false
            });
        }
    },

    bindInput: function(canvas) {
        // Keyboard
        document.addEventListener('keydown', function(e) {
            if (e.key === 'ArrowLeft')  Game.input.left = true;
            if (e.key === 'ArrowRight') Game.input.right = true;
            if (e.key === 'ArrowUp')    Game.input.up = true;
            if (e.key === 'ArrowDown')  Game.input.down = true;

            if (Game.state === 'TITLE' || Game.state === 'FINISH') {
                Game.startRace();
            }
        });

        document.addEventListener('keyup', function(e) {
            if (e.key === 'ArrowLeft')  Game.input.left = false;
            if (e.key === 'ArrowRight') Game.input.right = false;
            if (e.key === 'ArrowUp')    Game.input.up = false;
            if (e.key === 'ArrowDown')  Game.input.down = false;
        });

        // Touch
        canvas.addEventListener('touchstart', function(e) {
            e.preventDefault();
            if (Game.state === 'TITLE' || Game.state === 'FINISH') {
                Game.startRace();
                return;
            }
            Game.updateTouches(e.touches);
        });

        canvas.addEventListener('touchmove', function(e) {
            e.preventDefault();
            Game.updateTouches(e.touches);
        });

        canvas.addEventListener('touchend', function(e) {
            e.preventDefault();
            Game.updateTouches(e.touches);
        });

        canvas.addEventListener('touchcancel', function(e) {
            e.preventDefault();
            Game.input.left = false;
            Game.input.right = false;
        });

        // Mouse click for desktop
        canvas.addEventListener('click', function(e) {
            if (Game.state === 'TITLE' || Game.state === 'FINISH') {
                Game.startRace();
            }
        });
    },

    updateTouches: function(touches) {
        Game.input.left = false;
        Game.input.right = false;
        Game.input.up = true;

        var rect = Game.hudCanvas.getBoundingClientRect();
        var scaleX = CONFIG.width / rect.width;

        for (var i = 0; i < touches.length; i++) {
            var touchX = (touches[i].clientX - rect.left) * scaleX;
            if (touchX < CONFIG.width / 2) {
                Game.input.left = true;
            } else {
                Game.input.right = true;
            }
        }

        if (touches.length === 0) {
            Game.input.up = false;
        }
    },

    // Track last countdown value for beep triggering
    lastCountdownBeep: -1,

    startRace: function() {
        Game.playerX = 0;
        Game.playerZ = 0;
        Game.speed = 0;
        Game.steer = 0;
        Game.raceTime = 0;
        Game.position = CONFIG.aiCarCount + 1;
        Game.state = 'COUNTDOWN';
        Game.countdownTimer = 0;
        Game.countdownValue = 3;
        Game.lastCountdownBeep = -1;
        Game.crashed = false;
        Game.crashTimer = 0;
        Game.stuckTimer = 0;

        // Start audio on first user gesture
        Audio.start();

        Game.setupAI();
        Camera3D.reset(Track3D.trackPath);
    },

    // ===== UPDATE =====
    update: function(dt) {
        Game.frame++;

        switch (Game.state) {
            case 'TITLE':
                // Slowly move camera along track for title screen
                Game.playerZ += 1000 * dt;
                var stageLen = Road.stageLength();
                if (Game.playerZ >= stageLen) Game.playerZ = stageLen - 1;
                Camera3D.update(Track3D.trackPath, Game.playerZ, 0, 0, 0, dt);
                break;

            case 'COUNTDOWN':
                Game.countdownTimer += dt;
                if (Game.countdownTimer >= 1) {
                    Game.countdownTimer -= 1;
                    Game.countdownValue--;
                    if (Game.countdownValue < 0) {
                        Game.state = 'RACING';
                    }
                }
                // Play beep on each countdown number change
                if (Game.countdownValue !== Game.lastCountdownBeep && Game.countdownValue >= 0) {
                    Game.lastCountdownBeep = Game.countdownValue;
                    Audio.playBeep(Game.countdownValue === 0); // higher pitch for GO
                }
                // Update camera during countdown (but AI and player don't move)
                Camera3D.update(Track3D.trackPath, Game.playerZ, Game.playerX, 0, 0, dt);
                // Engine idle sound during countdown
                Audio.update(0, CONFIG.maxSpeed, true);
                // NOTE: AI does NOT move during countdown
                break;

            case 'RACING':
                Game.updateRacing(dt);
                break;

            case 'FINISH':
                Game.speed = Math.max(0, Game.speed - CONFIG.accel * dt);
                Game.playerZ += Game.speed * dt;
                var finishLen = Road.stageLength();
                if (Game.playerZ >= finishLen) Game.playerZ = finishLen - 1;
                Camera3D.update(Track3D.trackPath, Game.playerZ, Game.playerX, Game.steer, Game.speed, dt);
                break;
        }

        // Update engine sound
        var isEngineActive = (Game.state === 'RACING' || Game.state === 'COUNTDOWN' || Game.state === 'FINISH');
        Audio.update(Game.speed, CONFIG.maxSpeed, isEngineActive);

        // Update 3D car positions
        Car3D.updatePlayerCar(Track3D.trackPath, Game.playerZ, Game.playerX, Game.steer, Game.speed);
        Car3D.updateAICars(Track3D.trackPath, Game.aiCars);
    },

    updateRacing: function(dt) {
        var stageLength = Road.stageLength();

        // Handle crash recovery (1s delay after tree collision)
        if (Game.crashed) {
            Game.crashTimer += dt;
            if (Game.crashTimer >= CONFIG.crashRecoveryTime) {
                Game.crashed = false;
                Game.crashTimer = 0;
            }
            // During crash recovery: player doesn't move, AI keeps going
            Game.updateAI(dt);
            Game.calculatePosition();
            Game.raceTime += dt;
            Camera3D.update(Track3D.trackPath, Game.playerZ, Game.playerX, 0, 0, dt);
            return;
        }

        // Find current segment
        var playerSegIdx = Math.floor(Game.playerZ / CONFIG.segmentLength);
        playerSegIdx = Util.clamp(playerSegIdx, 0, Game.segments.length - 1);
        var currentSeg = Game.segments[playerSegIdx];

        // Steering
        Game.steer = 0;
        if (Game.input.left)  Game.steer = -1;
        if (Game.input.right) Game.steer = 1;

        // Auto-accelerate on desktop
        var accelerating = true;
        if (Game.input.down) accelerating = false;

        var onRoad = Math.abs(Game.playerX) < 1.0;

        // Speed update
        if (accelerating) {
            if (onRoad) {
                Game.speed += CONFIG.accel * dt;
            } else {
                Game.speed += CONFIG.accel * 0.3 * dt;
            }
        } else {
            Game.speed += CONFIG.braking * dt;
        }

        if (!onRoad) {
            Game.speed = Math.min(Game.speed, CONFIG.offRoadMaxSpeed);
            Game.speed += CONFIG.offRoadDecel * dt;
        }

        Game.speed += CONFIG.decel * dt;
        Game.speed = Util.clamp(Game.speed, 0, CONFIG.maxSpeed);

        // Stuck detection: if nearly stopped while off-road for 2.5s, auto-recover
        if (Game.speed < 200 && Math.abs(Game.playerX) > 1.0) {
            Game.stuckTimer += dt;
            if (Game.stuckTimer >= 2.5) {
                Game.playerX = 0;
                Game.speed = 500;
                Game.stuckTimer = 0;
            }
        } else {
            Game.stuckTimer = 0;
        }

        // Steering movement
        var speedPercent = Game.speed / CONFIG.maxSpeed;
        Game.playerX += Game.steer * CONFIG.steerSpeed * speedPercent * dt;

        // Centrifugal force
        Game.playerX -= currentSeg.curve * speedPercent * CONFIG.centrifugal * dt;

        // Clamp position
        Game.playerX = Util.clamp(Game.playerX, -2.0, 2.0);

        // Move forward
        Game.playerZ += Game.speed * dt;

        // Check tree collision (before stage completion check)
        Game.checkTreeCollisions();

        // Stage completion (single stage, no laps)
        if (Game.playerZ >= stageLength) {
            Game.playerZ = stageLength - 1;
            Game.state = 'FINISH';
            return;
        }

        Game.updateAI(dt);
        Game.checkCarCollisions();
        Game.calculatePosition();
        Game.raceTime += dt;

        // Camera
        Camera3D.update(Track3D.trackPath, Game.playerZ, Game.playerX, Game.steer, Game.speed, dt);
    },

    updateAI: function(dt) {
        var stageLength = Road.stageLength();

        for (var i = 0; i < Game.aiCars.length; i++) {
            var car = Game.aiCars[i];
            if (car.finished) continue;

            car.z += car.speed * dt;

            car.swerveTimer += dt * 0.5;
            car.offset += Math.sin(car.swerveTimer) * 0.002;
            car.offset = Util.clamp(car.offset, -0.8, 0.8);

            // AI finishes the stage
            if (car.z >= stageLength) {
                car.z = stageLength - 1;
                car.finished = true;
            }
        }
    },

    // Check collision with trees (off-road obstacles)
    checkTreeCollisions: function() {
        // Only check when player is off-road (beyond road edge)
        if (Math.abs(Game.playerX) < 1.05) return;

        var playerSegIdx = Math.floor(Game.playerZ / CONFIG.segmentLength);
        playerSegIdx = Util.clamp(playerSegIdx, 0, Game.segments.length - 1);

        // Check nearby segments for trees
        for (var di = -2; di <= 2; di++) {
            var si = playerSegIdx + di;
            if (si < 0 || si >= Game.segments.length) continue;

            var seg = Game.segments[si];
            for (var s = 0; s < seg.sprites.length; s++) {
                var sprite = seg.sprites[s];
                if (sprite.type !== 'tree') continue;

                // Check if player lateral position overlaps with tree
                var treeOffset = sprite.offset;
                var hitRadius = CONFIG.treeHitRadius;

                // Tree offset is in road-widths from center, playerX is -2..+2
                // Trees are placed at offset * halfWidth (in road units ~1.2-2.8)
                // Player is at playerX (-2 to +2)
                if (Math.abs(Game.playerX - treeOffset) < hitRadius + 0.3) {
                    // Also check Z proximity
                    var treeZ = si * CONFIG.segmentLength;
                    var dz = Math.abs(treeZ - Game.playerZ);
                    if (dz < CONFIG.segmentLength * 1.5) {
                        // CRASH! Respawn to center with delay
                        Game.crashed = true;
                        Game.crashTimer = 0;
                        Game.speed = 0;
                        Game.playerX = 0; // Move back to center
                        Game.stuckTimer = 0;
                        Audio.playCrash();
                        return;
                    }
                }
            }
        }
    },

    // Check collision with other cars — tight hitboxes for door-to-door racing
    checkCarCollisions: function() {
        for (var i = 0; i < Game.aiCars.length; i++) {
            var car = Game.aiCars[i];
            var dz = Math.abs(car.z - Game.playerZ);

            // Z proximity: only collide when cars are very close lengthwise
            if (dz > CONFIG.segmentLength * 0.8) continue;

            // Lateral overlap: car width ~0.25 each side (tight, allows door-to-door)
            if (Util.overlap(Game.playerX, 0.25, car.offset, 0.25, 1.0)) {
                // Gentle speed penalty (just a nudge, not a wall)
                Game.speed *= 0.92;
                // Push apart slightly
                if (Game.playerX > car.offset) {
                    Game.playerX += 0.02;
                } else {
                    Game.playerX -= 0.02;
                }
            }
        }
    },

    calculatePosition: function() {
        var pos = 1;
        for (var i = 0; i < Game.aiCars.length; i++) {
            var car = Game.aiCars[i];
            if (car.z > Game.playerZ) pos++;
        }
        Game.position = pos;
    },

    // ===== RENDER =====
    render: function() {
        // Render 3D scene
        Scene.render();

        // Render 2D HUD overlay
        HUD.clear();

        var stageLen = Road.stageLength();
        var progress = Util.clamp(Game.playerZ / stageLen, 0, 1);

        switch (Game.state) {
            case 'TITLE':
                HUD.renderTitle(Game.frame);
                break;

            case 'COUNTDOWN':
                HUD.renderHUD(Game.speed, Game.position, progress, Game.raceTime);
                HUD.renderCountdown(Game.countdownValue);
                HUD.renderCRT();
                break;

            case 'RACING':
                HUD.renderHUD(Game.speed, Game.position, progress, Game.raceTime);
                if (Game.crashed) {
                    HUD.renderCrashRecovery();
                }
                HUD.renderCRT();
                break;

            case 'FINISH':
                HUD.renderHUD(Game.speed, Game.position, 1.0, Game.raceTime);
                HUD.renderFinish(Game.position, Game.raceTime, Game.frame);
                break;
        }
    }
};

export default Game;
