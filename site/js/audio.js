// audio.js — Real Porsche 964 engine sound via Web Audio API
// Uses actual 964 flat-6 recording with playback rate modulation for RPM
// Pitch shifts up with speed — idle ~0.5x rate, full throttle ~2.0x rate
// Keeps synthesized wind noise, countdown beeps, and crash SFX

import CONFIG from './config.js';

var Audio = {
    ctx: null,
    masterGain: null,
    engineGain: null,
    started: false,

    // Real engine sample
    engineBuffer: null,   // decoded AudioBuffer
    engineSource: null,    // current BufferSource (looping)
    engineLoaded: false,

    // Wind noise (synthesized — complements the real engine)
    windGain: null,
    windNode: null,

    // Current engine RPM (0..1 mapped from speed)
    currentRpm: 0,
    targetRpm: 0,

    // Playback rate mapping: idle to redline
    rpmRateMin: 0.55,   // playback rate at idle (low growl)
    rpmRateMax: 2.0,    // playback rate at max speed (high scream)

    init: function() {
        Audio.started = false;
    },

    // Must be called from a user gesture (click/touch)
    start: function() {
        if (Audio.started) return;

        try {
            Audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.warn('Web Audio not supported');
            return;
        }

        Audio.started = true;

        // Master volume
        Audio.masterGain = Audio.ctx.createGain();
        Audio.masterGain.gain.value = 0.45;
        Audio.masterGain.connect(Audio.ctx.destination);

        // Engine gain envelope
        Audio.engineGain = Audio.ctx.createGain();
        Audio.engineGain.gain.value = 0;
        Audio.engineGain.connect(Audio.masterGain);

        // Load the real engine sample
        Audio.loadEngineSample();

        // === WIND NOISE (speed-dependent, synthesized) ===
        Audio.windNode = Audio.createNoiseSource();
        var windFilter = Audio.ctx.createBiquadFilter();
        windFilter.type = 'highpass';
        windFilter.frequency.value = 800;
        windFilter.Q.value = 0.5;

        Audio.windGain = Audio.ctx.createGain();
        Audio.windGain.gain.value = 0;

        Audio.windNode.connect(windFilter);
        windFilter.connect(Audio.windGain);
        Audio.windGain.connect(Audio.masterGain);
    },

    // Fetch and decode the real 964 engine sound file
    loadEngineSample: function() {
        fetch('audio/engine.m4a')
            .then(function(response) {
                if (!response.ok) throw new Error('Engine sample not found');
                return response.arrayBuffer();
            })
            .then(function(arrayBuffer) {
                return Audio.ctx.decodeAudioData(arrayBuffer);
            })
            .then(function(audioBuffer) {
                Audio.engineBuffer = audioBuffer;
                Audio.engineLoaded = true;
                console.log('964 engine sample loaded: ' + audioBuffer.duration.toFixed(1) + 's');

                // Start looping immediately
                Audio.startEngineLoop();
            })
            .catch(function(err) {
                console.warn('Failed to load engine sample, using fallback:', err);
                // Fallback: create a simple synthesized engine tone
                Audio.createFallbackEngine();
            });
    },

    // Start the engine sample looping (called after decode)
    startEngineLoop: function() {
        if (!Audio.engineBuffer || !Audio.ctx) return;

        // Stop existing source if any
        if (Audio.engineSource) {
            try { Audio.engineSource.stop(); } catch(e) {}
        }

        var source = Audio.ctx.createBufferSource();
        source.buffer = Audio.engineBuffer;
        source.loop = true;

        // Start at idle rate
        source.playbackRate.value = Audio.rpmRateMin;

        source.connect(Audio.engineGain);
        source.start();

        Audio.engineSource = source;
    },

    // Fallback if sample doesn't load — basic oscillator engine
    createFallbackEngine: function() {
        Audio.engineLoaded = false;

        var osc = Audio.ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.value = 80;
        osc.connect(Audio.engineGain);
        osc.start();

        // Store reference for RPM modulation
        Audio._fallbackOsc = osc;
    },

    // Create a looping noise buffer (white noise source)
    createNoiseSource: function() {
        var bufferSize = Audio.ctx.sampleRate * 2;
        var buffer = Audio.ctx.createBuffer(1, bufferSize, Audio.ctx.sampleRate);
        var data = buffer.getChannelData(0);

        for (var i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        var source = Audio.ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        source.start();
        return source;
    },

    // Update engine sound based on current speed (call every frame)
    update: function(speed, maxSpeed, isRacing) {
        if (!Audio.started || !Audio.ctx) return;

        // RPM normalized 0..1
        Audio.targetRpm = Math.max(0, speed / maxSpeed);

        // Smooth RPM changes (engine doesn't jump instantly)
        var rpmLerp = 0.06;
        Audio.currentRpm += (Audio.targetRpm - Audio.currentRpm) * rpmLerp;

        var rpm = Audio.currentRpm;

        // Engine volume — louder at higher RPM, with idle hum
        var engineVol = isRacing ? (0.25 + rpm * 0.75) : 0;
        Audio.engineGain.gain.value = engineVol;

        // Modulate playback rate for RPM (the key trick)
        if (Audio.engineSource && Audio.engineLoaded) {
            var rate = Audio.rpmRateMin + (Audio.rpmRateMax - Audio.rpmRateMin) * rpm;
            Audio.engineSource.playbackRate.value = rate;
        }

        // Fallback oscillator RPM modulation
        if (Audio._fallbackOsc) {
            Audio._fallbackOsc.frequency.value = 60 + rpm * 200;
        }

        // Wind noise — only at high speed
        var windVol = Math.max(0, (rpm - 0.3)) * 0.10;
        Audio.windGain.gain.value = windVol;
    },

    // Play countdown beep
    playBeep: function(isGo) {
        if (!Audio.started || !Audio.ctx) return;

        var osc = Audio.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = isGo ? 880 : 440;

        var gain = Audio.ctx.createGain();
        gain.gain.value = 0.25;

        osc.connect(gain);
        gain.connect(Audio.masterGain);

        var now = Audio.ctx.currentTime;
        osc.start(now);

        // Short beep: attack + decay
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + (isGo ? 0.4 : 0.2));
        osc.stop(now + (isGo ? 0.5 : 0.3));
    },

    // Play crash sound (impact + scrape)
    playCrash: function() {
        if (!Audio.started || !Audio.ctx) return;

        // Impact — short burst of low noise
        var impactBuffer = Audio.ctx.createBuffer(1, Audio.ctx.sampleRate * 0.3, Audio.ctx.sampleRate);
        var impactData = impactBuffer.getChannelData(0);
        for (var i = 0; i < impactData.length; i++) {
            var t = i / impactData.length;
            impactData[i] = (Math.random() * 2 - 1) * Math.exp(-t * 8);
        }

        var impactSource = Audio.ctx.createBufferSource();
        impactSource.buffer = impactBuffer;

        var impactFilter = Audio.ctx.createBiquadFilter();
        impactFilter.type = 'lowpass';
        impactFilter.frequency.value = 400;

        var impactGain = Audio.ctx.createGain();
        impactGain.gain.value = 0.5;

        impactSource.connect(impactFilter);
        impactFilter.connect(impactGain);
        impactGain.connect(Audio.masterGain);
        impactSource.start();

        // Metal scrape — higher frequency burst
        var scrapeOsc = Audio.ctx.createOscillator();
        scrapeOsc.type = 'sawtooth';
        scrapeOsc.frequency.value = 200;

        var scrapeGain = Audio.ctx.createGain();
        var now = Audio.ctx.currentTime;
        scrapeGain.gain.setValueAtTime(0.15, now);
        scrapeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

        scrapeOsc.connect(scrapeGain);
        scrapeGain.connect(Audio.masterGain);
        scrapeOsc.start(now);
        scrapeOsc.stop(now + 0.4);
    },

    // Mute/unmute
    setMuted: function(muted) {
        if (!Audio.masterGain) return;
        Audio.masterGain.gain.value = muted ? 0 : 0.45;
    },

    // Cleanup
    cleanup: function() {
        if (Audio.engineSource) {
            try { Audio.engineSource.stop(); } catch(e) {}
            Audio.engineSource = null;
        }
        if (Audio.ctx) {
            Audio.ctx.close();
            Audio.ctx = null;
        }
        Audio.started = false;
        Audio.engineLoaded = false;
        Audio.engineBuffer = null;
        Audio._fallbackOsc = null;
    }
};

export default Audio;
