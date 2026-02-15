// config.js — All tunable game constants (ES module)

var CONFIG = {
    // Canvas (9:16 portrait for Instagram/iPhone)
    width: 430,
    height: 932,

    // Road (used by road.js for segment generation)
    roadWidth: 2200,
    segmentLength: 200,
    totalSegments: 1000,
    lanes: 3,

    // Player physics — tuned for 275 km/h top speed feel (reduced 30% from original)
    maxSpeed: 6300,
    accel: 3850,
    braking: -3500,
    decel: -840,
    offRoadDecel: -3500,
    offRoadMaxSpeed: 2100,
    centrifugal: 0.03,
    steerSpeed: 3.15,

    // Display speed: at maxSpeed the HUD shows this many km/h
    topSpeedKmh: 275,

    // AI
    aiCarCount: 7,
    aiMinSpeed: 0.72,
    aiMaxSpeed: 0.88,

    // Race mode: single stage (no laps)
    // Stage length = totalSegments * segmentLength game units
    // Finish triggers when playerZ >= stageLength

    // 3D Camera
    cameraFov: 60,
    cameraHeight: 4,
    cameraDistance: 10,
    cameraLookAhead: 8,
    cameraLerp: 0.06,

    // 3D Track dimensions (world units)
    trackWidth: 12,
    curbWidth: 1.0,
    grassWidth: 20,

    // 3D Scale: convert game Z units to Three.js world units
    worldScale: 12 / 2200,

    // Tree collision hitbox (in road-width units)
    treeHitRadius: 0.15,

    // Crash recovery delay (seconds)
    crashRecoveryTime: 1.0,

    // PRINZIP R color palette
    colors: {
        SKY_TOP:      '#3388dd',
        SKY_BOTTOM:   '#88ccff',
        HORIZON_GLOW: '#ccddee',

        ROAD_A:    '#666b72',
        ROAD_B:    '#585d64',
        GRASS_A:   '#4a8a3a',
        GRASS_B:   '#3a7a2e',
        RUMBLE_A:  '#cc2233',
        RUMBLE_B:  '#ffffff',
        LANE_A:    '#ffffff',

        START_A:   '#ffffff',
        START_B:   '#cc2233',

        // Brand colors
        ROT:       '#881a23',
        GRUEN:     '#3b4838',
        OFFWHITE:  '#fbf5d9',
        GRAU:      '#555962',
        DUNKEL:    '#1a1a1a',
    }
};

export default CONFIG;
