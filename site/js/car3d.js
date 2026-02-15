// car3d.js — Procedural Porsche 964 C2
// Proportions matched to voxel reference images:
// - Massive rear haunches bulging past cabin
// - Dramatic roofline slope from cabin to tail
// - Compact cabin sitting forward
// - Full-width tail light bar (the money shot from chase cam)
// - Low flat nose, high rear = 911 wedge profile

import * as THREE from 'three';
import CONFIG from './config.js';
import Scene from './scene.js';
import Road from './road.js';

var Car3D = {
    playerCar: null,
    playerShadow: null,
    aiCars: [],

    buildCar: function(bodyColor, darkColor, isPlayer) {
        var group = new THREE.Group();

        var bodyMat = new THREE.MeshLambertMaterial({ color: new THREE.Color(bodyColor) });
        var darkMat = new THREE.MeshLambertMaterial({ color: new THREE.Color(darkColor) });
        var blackMat = new THREE.MeshLambertMaterial({ color: 0x111111 });
        var windowMat = new THREE.MeshLambertMaterial({ color: 0x112244, transparent: true, opacity: 0.7 });
        var chromeMat = new THREE.MeshLambertMaterial({ color: 0xcccccc });
        var redLightMat = new THREE.MeshBasicMaterial({ color: 0xdd1100 });
        var darkRedMat = new THREE.MeshBasicMaterial({ color: 0x880000 });
        var amberMat = new THREE.MeshBasicMaterial({ color: 0xffaa22 });
        var whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        var grilleMat = new THREE.MeshLambertMaterial({ color: 0x080808 });
        var panelMat = new THREE.MeshBasicMaterial({ color: 0x222222 });
        var valanceMat = new THREE.MeshLambertMaterial({ color: 0x111111 });
        var plateMat = new THREE.MeshBasicMaterial({ color: 0xeeeeee });
        var headlightMat = new THREE.MeshBasicMaterial({ color: 0xffffee });
        var bezelMat = new THREE.MeshLambertMaterial({ color: 0x444444 });
        var brakeMat = new THREE.MeshBasicMaterial({ color: 0xcc0000 });

        // ==================================================================
        // PROPORTIONS KEY (all in local units, scaled 0.48x at end)
        // Total length: ~5.0 units (-2.5 to +2.5 on Z axis)
        // Front width: ~2.0   Cabin width: ~1.8   Rear width: ~2.8
        // The rear is ~55% wider than the cabin — this IS the 911
        // ==================================================================

        // ====================== FLOOR PAN ======================
        var floor = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.10, 5.0), blackMat);
        floor.position.set(0, 0.15, 0);
        group.add(floor);

        // ====================== LOWER BODY ======================
        // Front (narrow)
        var lowerFront = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.32, 1.6), bodyMat);
        lowerFront.position.set(0, 0.36, -1.6);
        group.add(lowerFront);

        // Mid (doors, slightly wider)
        var lowerMid = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.36, 1.8), bodyMat);
        lowerMid.position.set(0, 0.38, -0.2);
        group.add(lowerMid);

        // Rear (WIDE — engine bay)
        var lowerRear = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.40, 2.0), bodyMat);
        lowerRear.position.set(0, 0.40, 1.2);
        group.add(lowerRear);

        // ====================== UPPER BODY ======================
        // Front upper (low 911 nose)
        var upperFront = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.18, 1.5), bodyMat);
        upperFront.position.set(0, 0.61, -1.6);
        upperFront.rotation.x = 0.10;
        group.add(upperFront);

        // Mid upper
        var upperMid = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.26, 1.6), bodyMat);
        upperMid.position.set(0, 0.67, -0.2);
        group.add(upperMid);

        // Rear upper (wide engine deck)
        var upperRear = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.28, 1.6), bodyMat);
        upperRear.position.set(0, 0.68, 1.1);
        group.add(upperRear);

        // ====================== HOOD ======================
        // Long sloping 911 nose — drops forward
        var hood = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.08, 1.8), bodyMat);
        hood.position.set(0, 0.72, -1.55);
        hood.rotation.x = 0.18;
        group.add(hood);

        // ====================== REAR HAUNCHES ======================
        // These are THE defining 964 feature — massive bulges over rear wheels
        // Must extend well beyond cabin and body width

        // Main haunch volume (left) — large sphere section
        var haunchL = new THREE.Mesh(
            new THREE.SphereGeometry(0.82, 12, 10, 0, Math.PI, 0, Math.PI),
            bodyMat
        );
        haunchL.rotation.z = Math.PI / 2;
        haunchL.rotation.y = -Math.PI / 2;
        haunchL.position.set(-1.08, 0.52, 1.15);
        haunchL.scale.set(1.3, 1.0, 0.85);
        group.add(haunchL);

        // Main haunch volume (right)
        var haunchR = new THREE.Mesh(
            new THREE.SphereGeometry(0.82, 12, 10, 0, Math.PI, 0, Math.PI),
            bodyMat
        );
        haunchR.rotation.z = -Math.PI / 2;
        haunchR.rotation.y = Math.PI / 2;
        haunchR.position.set(1.08, 0.52, 1.15);
        haunchR.scale.set(1.3, 1.0, 0.85);
        group.add(haunchR);

        // Haunch top crown (connects haunch to engine deck)
        var crownGeo = new THREE.BoxGeometry(0.55, 0.14, 1.8);
        var crownL = new THREE.Mesh(crownGeo, bodyMat);
        crownL.position.set(-1.18, 0.88, 1.1);
        group.add(crownL);
        var crownR = new THREE.Mesh(crownGeo, bodyMat);
        crownR.position.set(1.18, 0.88, 1.1);
        group.add(crownR);

        // Haunch inner fill (bridge haunch to main body)
        var fillGeo = new THREE.BoxGeometry(0.30, 0.55, 1.7);
        var fillL = new THREE.Mesh(fillGeo, bodyMat);
        fillL.position.set(-1.22, 0.55, 1.1);
        group.add(fillL);
        var fillR = new THREE.Mesh(fillGeo, bodyMat);
        fillR.position.set(1.22, 0.55, 1.1);
        group.add(fillR);

        // Rear quarter panel (visible from 3/4 view — fills the gap
        // between haunch sphere and the rear bumper face)
        var qPanelGeo = new THREE.BoxGeometry(0.40, 0.60, 0.50);
        var qPanelL = new THREE.Mesh(qPanelGeo, bodyMat);
        qPanelL.position.set(-1.25, 0.55, 2.0);
        group.add(qPanelL);
        var qPanelR = new THREE.Mesh(qPanelGeo, bodyMat);
        qPanelR.position.set(1.25, 0.55, 2.0);
        group.add(qPanelR);

        // ====================== FRONT FENDERS ======================
        // Smaller rounded bumps over front wheels
        var fFenderL = new THREE.Mesh(
            new THREE.SphereGeometry(0.48, 8, 7, 0, Math.PI, 0, Math.PI),
            bodyMat
        );
        fFenderL.rotation.z = Math.PI / 2;
        fFenderL.rotation.y = -Math.PI / 2;
        fFenderL.position.set(-0.80, 0.48, -1.5);
        fFenderL.scale.set(1.1, 0.65, 0.6);
        group.add(fFenderL);

        var fFenderR = new THREE.Mesh(
            new THREE.SphereGeometry(0.48, 8, 7, 0, Math.PI, 0, Math.PI),
            bodyMat
        );
        fFenderR.rotation.z = -Math.PI / 2;
        fFenderR.rotation.y = Math.PI / 2;
        fFenderR.position.set(0.80, 0.48, -1.5);
        fFenderR.scale.set(1.1, 0.65, 0.6);
        group.add(fFenderR);

        // ====================== CABIN ======================
        // Compact greenhouse, sits forward (ahead of rear axle)
        var cabin = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.48, 1.7), bodyMat);
        cabin.position.set(0, 1.04, -0.20);
        group.add(cabin);

        // ====================== C-PILLARS ======================
        // Thick, sloping down and back — THE 911 fastback signature
        var cPillarGeo = new THREE.BoxGeometry(0.22, 0.50, 1.0);
        var cPillarL = new THREE.Mesh(cPillarGeo, bodyMat);
        cPillarL.position.set(-0.78, 0.90, 0.50);
        cPillarL.rotation.x = -0.30;
        group.add(cPillarL);
        var cPillarR = new THREE.Mesh(cPillarGeo, bodyMat);
        cPillarR.position.set(0.78, 0.90, 0.50);
        cPillarR.rotation.x = -0.30;
        group.add(cPillarR);

        // A-pillars (windshield frame)
        var aPillarGeo = new THREE.BoxGeometry(0.05, 0.45, 0.05);
        var aPillarL = new THREE.Mesh(aPillarGeo, blackMat);
        aPillarL.position.set(-0.78, 1.12, -0.95);
        aPillarL.rotation.x = 0.38;
        group.add(aPillarL);
        var aPillarR = new THREE.Mesh(aPillarGeo, blackMat);
        aPillarR.position.set(0.78, 1.12, -0.95);
        aPillarR.rotation.x = 0.38;
        group.add(aPillarR);

        // ====================== ROOF ======================
        // Sphere cap for slight curve
        var roofMesh = new THREE.Mesh(
            new THREE.SphereGeometry(1.1, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.32),
            darkMat
        );
        roofMesh.position.set(0, 1.20, -0.20);
        roofMesh.scale.set(0.70, 0.22, 0.65);
        group.add(roofMesh);

        // Chrome drip rails
        var drip = new THREE.BoxGeometry(0.035, 0.025, 1.3);
        var dripL = new THREE.Mesh(drip, chromeMat);
        dripL.position.set(-0.72, 1.34, -0.20);
        group.add(dripL);
        var dripR = new THREE.Mesh(drip, chromeMat);
        dripR.position.set(0.72, 1.34, -0.20);
        group.add(dripR);

        // ====================== WINDSHIELDS ======================
        // Front — raked back
        var fWind = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.46, 0.05), windowMat);
        fWind.position.set(0, 1.10, -0.98);
        fWind.rotation.x = 0.42;
        group.add(fWind);

        // Rear — slopes down with roofline
        var rWind = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.36, 0.05), windowMat);
        rWind.position.set(0, 1.04, 0.68);
        rWind.rotation.x = -0.38;
        group.add(rWind);

        // Side windows
        var sWinGeo = new THREE.BoxGeometry(0.04, 0.30, 1.0);
        var sWinL = new THREE.Mesh(sWinGeo, windowMat);
        sWinL.position.set(-0.87, 1.10, -0.28);
        group.add(sWinL);
        var sWinR = new THREE.Mesh(sWinGeo, windowMat);
        sWinR.position.set(0.87, 1.10, -0.28);
        group.add(sWinR);

        // Quarter windows
        var qWinGeo = new THREE.BoxGeometry(0.04, 0.18, 0.30);
        var qWinL = new THREE.Mesh(qWinGeo, windowMat);
        qWinL.position.set(-0.87, 1.02, 0.48);
        group.add(qWinL);
        var qWinR = new THREE.Mesh(qWinGeo, windowMat);
        qWinR.position.set(0.87, 1.02, 0.48);
        group.add(qWinR);

        // B-pillars
        var bPilGeo = new THREE.BoxGeometry(0.05, 0.28, 0.04);
        var bPilL = new THREE.Mesh(bPilGeo, blackMat);
        bPilL.position.set(-0.88, 1.08, 0.30);
        group.add(bPilL);
        var bPilR = new THREE.Mesh(bPilGeo, blackMat);
        bPilR.position.set(0.88, 1.08, 0.30);
        group.add(bPilR);

        // ====================== ENGINE DECK ======================
        // Flat area behind cabin, above the flat-6
        var eDeck = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 1.2), bodyMat);
        eDeck.position.set(0, 0.86, 1.25);
        group.add(eDeck);

        // Engine lid seam
        var eLidSeam = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.006, 0.006), panelMat);
        eLidSeam.position.set(0, 0.90, 0.70);
        group.add(eLidSeam);

        // Slope from engine deck down to tail
        var tailSlope = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 0.55), bodyMat);
        tailSlope.position.set(0, 0.78, 1.95);
        tailSlope.rotation.x = -0.22;
        group.add(tailSlope);

        // ====================== DUCKTAIL SPOILER ======================
        var spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.05, 0.16), darkMat);
        spoiler.position.set(0, 0.88, 2.12);
        group.add(spoiler);
        var spSup1 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.10), darkMat);
        spSup1.position.set(-0.50, 0.84, 2.08);
        group.add(spSup1);
        var spSup2 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.10), darkMat);
        spSup2.position.set(0.50, 0.84, 2.08);
        group.add(spSup2);

        // ====================== REAR — THE MONEY SHOT ======================
        // This is what the chase camera sees. Must be perfect.

        // Engine grille (dark mesh with slats)
        var grille = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.20, 0.04), grilleMat);
        grille.position.set(0, 0.82, 2.22);
        group.add(grille);

        for (var s = 0; s < 5; s++) {
            var slat = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.010, 0.05), darkMat);
            slat.position.set(0, 0.74 + s * 0.04, 2.23);
            group.add(slat);
        }

        // FULL-WIDTH TAIL LIGHT BAR — the 964's most iconic feature
        // Dark housing spans the full width including haunches
        var tailHouse = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.16, 0.04),
            new THREE.MeshLambertMaterial({ color: 0x1a0000 }));
        tailHouse.position.set(0, 0.56, 2.22);
        group.add(tailHouse);

        // Main red light strip (bright, full width)
        var tailRed = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.09, 0.05), redLightMat);
        tailRed.position.set(0, 0.58, 2.23);
        group.add(tailRed);

        // Dark red lower strip
        var tailDark = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.04, 0.05), darkRedMat);
        tailDark.position.set(0, 0.52, 2.23);
        group.add(tailDark);

        // Amber turn signals at the far edges (wrap onto haunches)
        var amberGeo = new THREE.BoxGeometry(0.22, 0.12, 0.06);
        var amberL = new THREE.Mesh(amberGeo, amberMat);
        amberL.position.set(-1.28, 0.56, 2.22);
        group.add(amberL);
        var amberR = new THREE.Mesh(amberGeo, amberMat);
        amberR.position.set(1.28, 0.56, 2.22);
        group.add(amberR);

        // Reverse light (white, center)
        var revLight = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.06), whiteMat);
        revLight.position.set(0, 0.52, 2.24);
        group.add(revLight);

        // PRINZIP R text across tail light bar (like "PORSCHE" in reference)
        if (isPlayer) {
            var tailTextCanvas = document.createElement('canvas');
            tailTextCanvas.width = 256;
            tailTextCanvas.height = 32;
            var tCtx = tailTextCanvas.getContext('2d');
            tCtx.clearRect(0, 0, 256, 32);
            tCtx.fillStyle = '#ffffff';
            tCtx.font = 'bold 18px monospace';
            tCtx.textAlign = 'center';
            tCtx.fillText('PRINZIP R', 128, 22);
            var tailTextTex = new THREE.CanvasTexture(tailTextCanvas);
            var tailTextMtl = new THREE.MeshBasicMaterial({ map: tailTextTex, transparent: true });
            var tailTextMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.12), tailTextMtl);
            tailTextMesh.position.set(0, 0.58, 2.26);
            group.add(tailTextMesh);
        }

        // Rear bumper (body color)
        var rBumper = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 0.08), bodyMat);
        rBumper.position.set(0, 0.40, 2.24);
        group.add(rBumper);

        // Black bumper impact strip
        var rBumpStrip = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.04, 0.06), valanceMat);
        rBumpStrip.position.set(0, 0.40, 2.26);
        group.add(rBumpStrip);

        // Bumper seam line
        var rBumpSeam = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.010, 0.06), panelMat);
        rBumpSeam.position.set(0, 0.48, 2.23);
        group.add(rBumpSeam);

        // Lower valance (black)
        var rValance = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.10, 0.07), valanceMat);
        rValance.position.set(0, 0.26, 2.22);
        group.add(rValance);

        // Reflector strip
        var reflector = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.025, 0.06), brakeMat);
        reflector.position.set(0, 0.20, 2.23);
        group.add(reflector);

        // License plate
        var plate = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.13, 0.04), plateMat);
        plate.position.set(0, 0.33, 2.27);
        group.add(plate);

        if (isPlayer) {
            var pCanvas = document.createElement('canvas');
            pCanvas.width = 128; pCanvas.height = 32;
            var pCtx = pCanvas.getContext('2d');
            pCtx.fillStyle = '#eeeeee';
            pCtx.fillRect(0, 0, 128, 32);
            pCtx.fillStyle = '#222222';
            pCtx.font = 'bold 15px monospace';
            pCtx.textAlign = 'center';
            pCtx.fillText('PRINZIP R', 64, 22);
            var pTex = new THREE.CanvasTexture(pCanvas);
            var pMtl = new THREE.MeshBasicMaterial({ map: pTex });
            var pMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.70, 0.11), pMtl);
            pMesh.position.set(0, 0.33, 2.30);
            group.add(pMesh);
        }

        // Exhaust pipes
        var exhGeo = new THREE.CylinderGeometry(0.05, 0.06, 0.22, 8);
        var exhMat = new THREE.MeshLambertMaterial({ color: 0x555555 });
        var exh1 = new THREE.Mesh(exhGeo, exhMat);
        exh1.rotation.x = Math.PI / 2;
        exh1.position.set(-0.35, 0.18, 2.32);
        group.add(exh1);
        var exh2 = new THREE.Mesh(exhGeo, exhMat);
        exh2.rotation.x = Math.PI / 2;
        exh2.position.set(0.35, 0.18, 2.32);
        group.add(exh2);

        // ====================== FRONT ======================
        // Round headlights (pop-up style on 964)
        var bzlGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.04, 12);
        var lnsGeo = new THREE.CylinderGeometry(0.13, 0.13, 0.05, 12);

        var bzlL = new THREE.Mesh(bzlGeo, bezelMat);
        bzlL.rotation.x = Math.PI / 2;
        bzlL.position.set(-0.58, 0.62, -2.42);
        group.add(bzlL);
        var lnsL = new THREE.Mesh(lnsGeo, headlightMat);
        lnsL.rotation.x = Math.PI / 2;
        lnsL.position.set(-0.58, 0.62, -2.44);
        group.add(lnsL);

        var bzlR = new THREE.Mesh(bzlGeo, bezelMat);
        bzlR.rotation.x = Math.PI / 2;
        bzlR.position.set(0.58, 0.62, -2.42);
        group.add(bzlR);
        var lnsR = new THREE.Mesh(lnsGeo, headlightMat);
        lnsR.rotation.x = Math.PI / 2;
        lnsR.position.set(0.58, 0.62, -2.44);
        group.add(lnsR);

        // Front bumper
        var fBumper = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.12, 0.08), bodyMat);
        fBumper.position.set(0, 0.40, -2.42);
        group.add(fBumper);

        // Front valance (black)
        var fValance = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.10, 0.06), valanceMat);
        fValance.position.set(0, 0.26, -2.40);
        group.add(fValance);

        // Fog lights (amber)
        var fog1 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, 0.06), amberMat);
        fog1.position.set(-0.62, 0.36, -2.44);
        group.add(fog1);
        var fog2 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, 0.06), amberMat);
        fog2.position.set(0.62, 0.36, -2.44);
        group.add(fog2);

        // Front plate
        var fPlate = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.11, 0.04), plateMat);
        fPlate.position.set(0, 0.18, -2.42);
        group.add(fPlate);

        // Air intake
        var intake = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.06, 0.06), panelMat);
        intake.position.set(0, 0.26, -2.42);
        group.add(intake);

        // ====================== SIDE DETAILS ======================

        // Mirrors (body-color, 964 flag-style)
        var mirGeo = new THREE.BoxGeometry(0.15, 0.03, 0.03);
        var mirHeadGeo = new THREE.BoxGeometry(0.08, 0.07, 0.05);
        var mirGlassGeo = new THREE.BoxGeometry(0.015, 0.05, 0.04);

        // Left mirror
        group.add(new THREE.Mesh(mirGeo, bodyMat).translateX(-0.96).translateY(0.98).translateZ(-0.65));
        var mhL = new THREE.Mesh(mirHeadGeo, bodyMat);
        mhL.position.set(-1.08, 0.98, -0.65);
        group.add(mhL);
        var mgL = new THREE.Mesh(mirGlassGeo, panelMat);
        mgL.position.set(-1.13, 0.98, -0.65);
        group.add(mgL);

        // Right mirror
        group.add(new THREE.Mesh(mirGeo, bodyMat).translateX(0.96).translateY(0.98).translateZ(-0.65));
        var mhR = new THREE.Mesh(mirHeadGeo, bodyMat);
        mhR.position.set(1.08, 0.98, -0.65);
        group.add(mhR);
        var mgR = new THREE.Mesh(mirGlassGeo, panelMat);
        mgR.position.set(1.13, 0.98, -0.65);
        group.add(mgR);

        // Door handles (chrome)
        var hdlGeo = new THREE.BoxGeometry(0.04, 0.025, 0.12);
        var hdlL = new THREE.Mesh(hdlGeo, chromeMat);
        hdlL.position.set(-1.06, 0.76, -0.05);
        group.add(hdlL);
        var hdlR = new THREE.Mesh(hdlGeo, chromeMat);
        hdlR.position.set(1.06, 0.76, -0.05);
        group.add(hdlR);

        // Door seams
        var dsGeo = new THREE.BoxGeometry(0.006, 0.35, 0.006);
        var dsL = new THREE.Mesh(dsGeo, panelMat);
        dsL.position.set(-0.88, 0.68, 0.08);
        group.add(dsL);
        var dsR = new THREE.Mesh(dsGeo, panelMat);
        dsR.position.set(0.88, 0.68, 0.08);
        group.add(dsR);

        // Body crease lines
        var clGeo = new THREE.BoxGeometry(0.006, 0.006, 3.0);
        var clL = new THREE.Mesh(clGeo, panelMat);
        clL.position.set(-1.02, 0.56, -0.2);
        group.add(clL);
        var clR = new THREE.Mesh(clGeo, panelMat);
        clR.position.set(1.02, 0.56, -0.2);
        group.add(clR);

        // Rocker panels
        var rkGeo = new THREE.BoxGeometry(0.05, 0.06, 3.6);
        var rkL = new THREE.Mesh(rkGeo, valanceMat);
        rkL.position.set(-1.00, 0.17, -0.1);
        group.add(rkL);
        var rkR = new THREE.Mesh(rkGeo, valanceMat);
        rkR.position.set(1.00, 0.17, -0.1);
        group.add(rkR);

        // Rear wiper
        var wiper = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.008, 0.008), blackMat);
        wiper.position.set(0, 1.10, 0.65);
        wiper.rotation.z = -0.08;
        group.add(wiper);

        // Antenna
        var antenna = new THREE.Mesh(
            new THREE.CylinderGeometry(0.005, 0.010, 0.45, 4), blackMat
        );
        antenna.position.set(-0.40, 1.48, 0.40);
        antenna.rotation.z = 0.10;
        group.add(antenna);

        // ====================== WHEELS ======================
        // Front: 205/55 R16, Rear: 225/50 R16 (964 spec)
        // Rears are wider and slightly larger
        var wheelMtl = new THREE.MeshLambertMaterial({ color: 0x1a1a1a });
        var rimMtl = new THREE.MeshLambertMaterial({ color: 0xbbbbbb });
        var capMtl = new THREE.MeshLambertMaterial({ color: 0x999999 });
        var brkMtl = new THREE.MeshLambertMaterial({ color: 0x666666 });

        var wheels = [
            { x: -0.92, y: 0.28, z: -1.50, tr: 0.28, tw: 0.20, rr: 0.18 },
            { x:  0.92, y: 0.28, z: -1.50, tr: 0.28, tw: 0.20, rr: 0.18 },
            { x: -1.15, y: 0.30, z:  1.15, tr: 0.30, tw: 0.28, rr: 0.20 },
            { x:  1.15, y: 0.30, z:  1.15, tr: 0.30, tw: 0.28, rr: 0.20 }
        ];

        for (var i = 0; i < wheels.length; i++) {
            var w = wheels[i];

            var tire = new THREE.Mesh(new THREE.CylinderGeometry(w.tr, w.tr, w.tw, 12), wheelMtl);
            tire.rotation.z = Math.PI / 2;
            tire.position.set(w.x, w.y, w.z);
            group.add(tire);

            var rim = new THREE.Mesh(new THREE.CylinderGeometry(w.rr, w.rr, w.tw + 0.01, 5), rimMtl);
            rim.rotation.z = Math.PI / 2;
            rim.position.set(w.x, w.y, w.z);
            group.add(rim);

            var cap = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, w.tw + 0.02, 8), capMtl);
            cap.rotation.z = Math.PI / 2;
            cap.position.set(w.x, w.y, w.z);
            group.add(cap);

            var brk = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.025, 12), brkMtl);
            brk.rotation.z = Math.PI / 2;
            brk.position.set(w.x * 0.96, w.y, w.z);
            group.add(brk);
        }

        // Wheel arch recesses
        var archMtl = new THREE.MeshLambertMaterial({ color: 0x0a0a0a });
        var aFL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.55), archMtl);
        aFL.position.set(-0.86, 0.50, -1.50);
        group.add(aFL);
        var aFR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.55), archMtl);
        aFR.position.set(0.86, 0.50, -1.50);
        group.add(aFR);
        var aRL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 0.60), archMtl);
        aRL.position.set(-1.18, 0.52, 1.15);
        group.add(aRL);
        var aRR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 0.60), archMtl);
        aRR.position.set(1.18, 0.52, 1.15);
        group.add(aRR);

        // ====================== SCALE + ORIENT ======================
        group.scale.set(0.48, 0.48, 0.48);

        var wrapper = new THREE.Group();
        wrapper.add(group);
        group.rotation.y = Math.PI; // rear faces camera

        return wrapper;
    },

    createPlayerCar: function() {
        Car3D.playerCar = Car3D.buildCar('#1a2744', '#0f1a2e', true);
        Scene.scene.add(Car3D.playerCar);

        var shadowGeo = new THREE.CircleGeometry(1.2, 16);
        var shadowMat = new THREE.MeshBasicMaterial({
            color: 0x000000, transparent: true, opacity: 0.3, depthWrite: false
        });
        Car3D.playerShadow = new THREE.Mesh(shadowGeo, shadowMat);
        Car3D.playerShadow.rotation.x = -Math.PI / 2;
        Car3D.playerShadow.position.y = 0.02;
        Scene.scene.add(Car3D.playerShadow);
    },

    createAICars: function(count) {
        var aiColors = [
            { body: '#cc2222', dark: '#8a1515' },
            { body: '#6b1010', dark: '#3d0808' },
            { body: '#aa1818', dark: '#701010' },
            { body: '#dd3030', dark: '#991818' },
            { body: '#551515', dark: '#2a0a0a' },
            { body: '#bb2525', dark: '#7a1515' },
            { body: '#991a1a', dark: '#5a0e0e' }
        ];

        Car3D.aiCars = [];
        for (var i = 0; i < count; i++) {
            var c = aiColors[i % aiColors.length];
            var car = Car3D.buildCar(c.body, c.dark, false);
            Scene.scene.add(car);
            Car3D.aiCars.push(car);
        }
    },

    updatePlayerCar: function(trackPath, playerZ, playerX, steer, speed) {
        var info = Road.positionOnTrack(trackPath, playerZ, playerX);
        var pos = info.position;
        var tan = info.tangent;

        Car3D.playerCar.position.set(pos.x, pos.y + 0.05, pos.z);
        Car3D.playerCar.rotation.y = Math.atan2(tan.x, tan.z);
        Car3D.playerCar.rotation.z = -steer * 0.05;

        var bounce = Math.sin(Date.now() * 0.012) * (speed / CONFIG.maxSpeed) * 0.025;
        Car3D.playerCar.position.y += bounce;

        Car3D.playerShadow.position.set(pos.x, 0.02, pos.z);
    },

    updateAICars: function(trackPath, aiCarData) {
        for (var i = 0; i < Car3D.aiCars.length; i++) {
            if (i >= aiCarData.length) {
                Car3D.aiCars[i].visible = false;
                continue;
            }
            var data = aiCarData[i];
            var info = Road.positionOnTrack(trackPath, data.z, data.offset);
            var pos = info.position;
            var tan = info.tangent;

            Car3D.aiCars[i].visible = true;
            Car3D.aiCars[i].position.set(pos.x, pos.y + 0.05, pos.z);
            Car3D.aiCars[i].rotation.y = Math.atan2(tan.x, tan.z);
        }
    },

    cleanup: function() {
        if (Car3D.playerCar) {
            Scene.scene.remove(Car3D.playerCar);
            Car3D.playerCar = null;
        }
        if (Car3D.playerShadow) {
            Scene.scene.remove(Car3D.playerShadow);
            Car3D.playerShadow = null;
        }
        for (var i = 0; i < Car3D.aiCars.length; i++) {
            Scene.scene.remove(Car3D.aiCars[i]);
        }
        Car3D.aiCars = [];
    }
};

export default Car3D;
