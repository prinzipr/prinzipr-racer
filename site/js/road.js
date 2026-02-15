// road.js — Track generation and segment data (ES module)

import CONFIG from './config.js';
import Util from './utils.js';

var Road = {
    // Build a segment
    segment: function(index, curve) {
        var z = index * CONFIG.segmentLength;
        return {
            index: index,
            z: z,
            curve: curve || 0,
            sprites: [],
            cars: []
        };
    },

    // Build the full track — returns array of segments
    // This is now a single long rally stage (~3km), not a loop
    buildTrack: function() {
        var segments = [];
        var n = 0;

        function addStraight(count) {
            for (var i = 0; i < count; i++) {
                segments.push(Road.segment(n++, 0));
            }
        }

        function addCurve(enter, hold, leave, curvature) {
            for (var i = 0; i < enter; i++) {
                segments.push(Road.segment(n++, Util.easeIn(0, curvature, i / enter)));
            }
            for (var i = 0; i < hold; i++) {
                segments.push(Road.segment(n++, curvature));
            }
            for (var i = 0; i < leave; i++) {
                segments.push(Road.segment(n++, Util.easeInOut(curvature, 0, i / leave)));
            }
        }

        function addSCurve(enter, hold, leave, curvature) {
            addCurve(enter, hold, leave, curvature);
            addCurve(enter, hold, leave, -curvature);
        }

        // ---- Rally Stage Layout ----
        // Curvature guide (with multiplier 0.5, scale 0.00545):
        //   3-5  = gentle sweep (~10-20°)
        //   8-12 = medium bend (~30-45°)
        //   20+  = sharp 80° turn

        // Start/finish area with buildings
        addStraight(30);

        // First gentle right sweep
        addCurve(10, 25, 10, 5);
        addStraight(15);

        // ★ SHARP 80° LEFT — big braking zone, tight turn
        addCurve(8, 20, 8, -22);
        addStraight(12);

        // S-curve through forest
        addSCurve(6, 12, 6, 8);
        addStraight(12);

        // Long sweeping right
        addCurve(15, 35, 15, 4);
        addStraight(20);

        // Chicane
        addCurve(5, 8, 5, 10);
        addCurve(5, 8, 5, -10);
        addStraight(15);

        // Fast left
        addCurve(10, 20, 10, -7);
        addStraight(25);

        // ★ SHARP 80° RIGHT — late apex, hard turn
        addCurve(8, 20, 8, 22);
        addStraight(18);

        // Double apex right
        addCurve(8, 12, 5, 8);
        addStraight(5);
        addCurve(5, 12, 8, 8);
        addStraight(20);

        // Tight left
        addCurve(6, 10, 6, -12);
        addStraight(12);

        // Long S-curve
        addSCurve(8, 15, 8, 6);
        addStraight(18);

        // ★ SHARP 80° LEFT — dramatic near-hairpin before final section
        addCurve(8, 20, 8, -22);
        addStraight(15);

        // Sweeping right into fast section
        addCurve(12, 30, 12, 4);
        addStraight(30);

        // Medium left
        addCurve(8, 18, 8, -8);
        addStraight(15);

        // Fast right-left combo
        addCurve(6, 10, 6, 7);
        addCurve(6, 10, 6, -7);
        addStraight(20);

        // Final approach — long straight to finish
        addStraight(40);

        // Pad remaining with straight
        var remaining = CONFIG.totalSegments - n;
        if (remaining > 0) addStraight(remaining);
        segments.length = CONFIG.totalSegments;

        Road.placeSprites(segments);
        return segments;
    },

    // Distribute trees, signs, buildings, and banners along the track
    placeSprites: function(segments) {
        var totalSeg = segments.length;

        for (var i = 0; i < totalSeg; i++) {
            // Dense trees on both sides (rally forest feel)
            if (i % 3 === 0) {
                segments[i].sprites.push({
                    type: 'tree',
                    offset: -1 * (1.2 + Math.random() * 0.5),
                    variant: Util.randomInt(0, 2)
                });
            }
            if (i % 3 === 1) {
                segments[i].sprites.push({
                    type: 'tree',
                    offset: 1 * (1.2 + Math.random() * 0.5),
                    variant: Util.randomInt(0, 2)
                });
            }
            // Extra trees for depth
            if (i % 5 === 0) {
                segments[i].sprites.push({
                    type: 'tree',
                    offset: (Math.random() > 0.5 ? 1 : -1) * (1.8 + Math.random() * 0.8),
                    variant: Util.randomInt(0, 2)
                });
            }
            if (i % 7 === 0) {
                segments[i].sprites.push({
                    type: 'tree',
                    offset: (Math.random() > 0.5 ? 1 : -1) * (2.2 + Math.random() * 0.6),
                    variant: Util.randomInt(0, 2)
                });
            }

            // Signs along the route
            if (i % 40 === 20) {
                segments[i].sprites.push({
                    type: 'sign',
                    offset: (Math.random() > 0.5 ? 1 : -1) * 1.15
                });
            }

            // Buildings at start area
            if (i >= 0 && i <= 25 && i % 8 === 0) {
                segments[i].sprites.push({ type: 'building', offset: -1.5, variant: i % 16 === 0 ? 0 : 1 });
                segments[i].sprites.push({ type: 'building', offset: 1.5, variant: i % 16 === 0 ? 1 : 0 });
            }

            // Buildings near finish
            if (i >= totalSeg - 40 && i <= totalSeg - 5 && i % 10 === 0) {
                segments[i].sprites.push({
                    type: 'building',
                    offset: (i % 20 === 0 ? -1 : 1) * 1.6,
                    variant: Util.randomInt(0, 1)
                });
            }

            // Mid-stage buildings (service area)
            if (i >= 400 && i <= 430 && i % 8 === 0) {
                segments[i].sprites.push({ type: 'building', offset: -1.5, variant: 0 });
                segments[i].sprites.push({ type: 'building', offset: 1.5, variant: 1 });
            }

            // Start banner
            if (i === 3) {
                segments[i].sprites.push({ type: 'banner', offset: 0 });
            }
            // Finish banner
            if (i === totalSeg - 10) {
                segments[i].sprites.push({ type: 'banner', offset: 0 });
            }
        }
    },

    // Total stage length in game units
    stageLength: function() {
        return CONFIG.totalSegments * CONFIG.segmentLength;
    },

    // Alias for backward compatibility
    trackLength: function() {
        return Road.stageLength();
    },

    findSegment: function(segments, z) {
        var index = Math.floor(z / CONFIG.segmentLength);
        index = Util.clamp(index, 0, segments.length - 1);
        return segments[index];
    },

    // Convert track segments into an array of 3D control points
    // Linear path (not a loop) — a straight-ish road that bends with curves
    toThreePath: function(segments) {
        var points = [];
        var totalSegs = segments.length;
        var scale = CONFIG.worldScale;
        var segLen = CONFIG.segmentLength * scale;

        // Start heading in -Z direction (into the screen)
        var angle = 0;
        var posX = 0;
        var posZ = 0;

        for (var i = 0; i < totalSegs; i++) {
            var seg = segments[i];

            // Curve value steers the angle
            // With scale=0.00545 and mult=0.5:
            // curvature 3 over 30 segs ≈ gentle sweep (~14°)
            // curvature 10 over 30 segs ≈ medium bend (~44°)
            // curvature 25 over 30 segs ≈ sharp 80° turn
            angle += seg.curve * scale * 0.5;

            // Step forward along current heading
            posX += Math.sin(angle) * segLen;
            posZ += -Math.cos(angle) * segLen;

            points.push({
                x: posX,
                y: 0,
                z: posZ
            });
        }

        return points;
    },

    // Get the position and direction on the track at a given game-Z coordinate
    // For a linear stage: clamp instead of wrap
    positionOnTrack: function(trackPath, gameZ, xOffset) {
        var stageLen = Road.stageLength();

        // Clamp to stage bounds (no wrapping for linear stage)
        var clampedZ = Util.clamp(gameZ, 0, stageLen - 1);
        var normalizedZ = clampedZ / stageLen; // 0..1 along track

        var totalPoints = trackPath.length - 1;
        var exactIndex = normalizedZ * totalPoints;
        var i0 = Math.floor(exactIndex);
        var frac = exactIndex - i0;

        if (i0 >= totalPoints) i0 = totalPoints - 1;
        var i1 = Math.min(i0 + 1, totalPoints);

        var p0 = trackPath[i0];
        var p1 = trackPath[i1];

        // Interpolate position
        var pos = {
            x: p0.x + (p1.x - p0.x) * frac,
            y: p0.y + (p1.y - p0.y) * frac,
            z: p0.z + (p1.z - p0.z) * frac
        };

        // Tangent (forward direction)
        var tangent = {
            x: p1.x - p0.x,
            y: p1.y - p0.y,
            z: p1.z - p0.z
        };
        var tLen = Math.sqrt(tangent.x * tangent.x + tangent.y * tangent.y + tangent.z * tangent.z);
        if (tLen > 0) {
            tangent.x /= tLen;
            tangent.y /= tLen;
            tangent.z /= tLen;
        }

        // Right vector (perpendicular to tangent on XZ plane)
        var right = {
            x: -tangent.z,
            y: 0,
            z: tangent.x
        };

        // Apply lateral offset (xOffset is -1..+1 in game coords, scale to world width)
        var halfWidth = CONFIG.trackWidth / 2;
        pos.x += right.x * xOffset * halfWidth;
        pos.z += right.z * xOffset * halfWidth;

        return {
            position: pos,
            tangent: tangent,
            right: right,
            segIndex: i0
        };
    }
};

export default Road;
