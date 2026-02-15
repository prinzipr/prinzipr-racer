// hud.js — 2D Canvas overlay for HUD, title, countdown, finish screens

import CONFIG from './config.js';
import Util from './utils.js';

var HUD = {
    canvas: null,
    ctx: null,

    // Bitmap pixel font (5x7 grid)
    fontData: {
        'A': [[0,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,1,1,1,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1]],
        'B': [[1,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,1,1,1,0]],
        'C': [[0,1,1,1,0],[1,0,0,0,1],[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,1],[0,1,1,1,0]],
        'D': [[1,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,1,1,1,0]],
        'E': [[1,1,1,1,1],[1,0,0,0,0],[1,0,0,0,0],[1,1,1,1,0],[1,0,0,0,0],[1,0,0,0,0],[1,1,1,1,1]],
        'F': [[1,1,1,1,1],[1,0,0,0,0],[1,0,0,0,0],[1,1,1,1,0],[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0]],
        'G': [[0,1,1,1,0],[1,0,0,0,1],[1,0,0,0,0],[1,0,1,1,1],[1,0,0,0,1],[1,0,0,0,1],[0,1,1,1,0]],
        'H': [[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,1,1,1,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1]],
        'I': [[1,1,1,1,1],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[1,1,1,1,1]],
        'J': [[0,0,0,0,1],[0,0,0,0,1],[0,0,0,0,1],[0,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[0,1,1,1,0]],
        'K': [[1,0,0,0,1],[1,0,0,1,0],[1,0,1,0,0],[1,1,0,0,0],[1,0,1,0,0],[1,0,0,1,0],[1,0,0,0,1]],
        'L': [[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0],[1,1,1,1,1]],
        'M': [[1,0,0,0,1],[1,1,0,1,1],[1,0,1,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1]],
        'N': [[1,0,0,0,1],[1,1,0,0,1],[1,0,1,0,1],[1,0,0,1,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1]],
        'O': [[0,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[0,1,1,1,0]],
        'P': [[1,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,1,1,1,0],[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0]],
        'Q': [[0,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,1,0,1],[1,0,0,1,0],[0,1,1,0,1]],
        'R': [[1,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,1,1,1,0],[1,0,1,0,0],[1,0,0,1,0],[1,0,0,0,1]],
        'S': [[0,1,1,1,0],[1,0,0,0,1],[1,0,0,0,0],[0,1,1,1,0],[0,0,0,0,1],[1,0,0,0,1],[0,1,1,1,0]],
        'T': [[1,1,1,1,1],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0]],
        'U': [[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[0,1,1,1,0]],
        'V': [[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[0,1,0,1,0],[0,1,0,1,0],[0,0,1,0,0]],
        'W': [[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,1,0,1],[1,0,1,0,1],[1,1,0,1,1],[1,0,0,0,1]],
        'X': [[1,0,0,0,1],[1,0,0,0,1],[0,1,0,1,0],[0,0,1,0,0],[0,1,0,1,0],[1,0,0,0,1],[1,0,0,0,1]],
        'Y': [[1,0,0,0,1],[1,0,0,0,1],[0,1,0,1,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0]],
        'Z': [[1,1,1,1,1],[0,0,0,0,1],[0,0,0,1,0],[0,0,1,0,0],[0,1,0,0,0],[1,0,0,0,0],[1,1,1,1,1]],
        '0': [[0,1,1,1,0],[1,0,0,1,1],[1,0,1,0,1],[1,1,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[0,1,1,1,0]],
        '1': [[0,0,1,0,0],[0,1,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,1,1,1,0]],
        '2': [[0,1,1,1,0],[1,0,0,0,1],[0,0,0,0,1],[0,0,0,1,0],[0,0,1,0,0],[0,1,0,0,0],[1,1,1,1,1]],
        '3': [[0,1,1,1,0],[1,0,0,0,1],[0,0,0,0,1],[0,0,1,1,0],[0,0,0,0,1],[1,0,0,0,1],[0,1,1,1,0]],
        '4': [[0,0,0,1,0],[0,0,1,1,0],[0,1,0,1,0],[1,0,0,1,0],[1,1,1,1,1],[0,0,0,1,0],[0,0,0,1,0]],
        '5': [[1,1,1,1,1],[1,0,0,0,0],[1,1,1,1,0],[0,0,0,0,1],[0,0,0,0,1],[1,0,0,0,1],[0,1,1,1,0]],
        '6': [[0,1,1,1,0],[1,0,0,0,0],[1,0,0,0,0],[1,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[0,1,1,1,0]],
        '7': [[1,1,1,1,1],[0,0,0,0,1],[0,0,0,1,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0]],
        '8': [[0,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[0,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[0,1,1,1,0]],
        '9': [[0,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[0,1,1,1,1],[0,0,0,0,1],[0,0,0,0,1],[0,1,1,1,0]],
        '/': [[0,0,0,0,1],[0,0,0,0,1],[0,0,0,1,0],[0,0,1,0,0],[0,1,0,0,0],[1,0,0,0,0],[1,0,0,0,0]],
        ':': [[0,0,0,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,0,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,0,0,0]],
        '.': [[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,1,0,0],[0,0,1,0,0]],
        '-': [[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[1,1,1,1,1],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0]],
        ' ': [[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0]],
        '!': [[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,0,0,0],[0,0,1,0,0]],
        '%': [[1,1,0,0,1],[1,1,0,1,0],[0,0,0,1,0],[0,0,1,0,0],[0,1,0,0,0],[0,1,0,1,1],[1,0,0,1,1]],
    },

    init: function(canvas) {
        HUD.canvas = canvas;
        HUD.ctx = canvas.getContext('2d');
        canvas.width = CONFIG.width;
        canvas.height = CONFIG.height;
    },

    resize: function(displayW, displayH) {
        HUD.canvas.style.width = displayW + 'px';
        HUD.canvas.style.height = displayH + 'px';
    },

    clear: function() {
        HUD.ctx.clearRect(0, 0, CONFIG.width, CONFIG.height);
    },

    drawText: function(ctx, text, x, y, scale, color, align) {
        var str = text.toUpperCase();
        var charW = 6 * scale;
        var totalW = str.length * charW;
        var startX = x;
        if (align === 'center') startX = x - totalW / 2;
        else if (align === 'right') startX = x - totalW;

        ctx.fillStyle = color;
        for (var i = 0; i < str.length; i++) {
            var glyph = HUD.fontData[str[i]];
            if (!glyph) continue;
            for (var r = 0; r < glyph.length; r++) {
                for (var c = 0; c < glyph[r].length; c++) {
                    if (glyph[r][c]) {
                        ctx.fillRect(
                            startX + (i * charW) + (c * scale),
                            y + (r * scale),
                            scale, scale
                        );
                    }
                }
            }
        }
    },

    drawTextShadow: function(ctx, text, x, y, scale, color, align) {
        HUD.drawText(ctx, text, x + scale, y + scale, scale, 'rgba(0,0,0,0.7)', align);
        HUD.drawText(ctx, text, x, y, scale, color, align);
    },

    // ===== RACING HUD =====
    // Now shows progress bar instead of laps
    renderHUD: function(speed, position, progress, raceTime) {
        var ctx = HUD.ctx;
        var w = CONFIG.width;
        var c = CONFIG.colors;

        // Top banner
        ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
        ctx.fillRect(0, 0, w, 55);
        ctx.fillStyle = c.ROT;
        ctx.fillRect(0, 52, w, 3);

        HUD.drawTextShadow(ctx, 'PRINZIP R RACER', w / 2, 4, 2, c.ROT, 'center');
        HUD.drawTextShadow(ctx, 'POS', 12, 24, 2, '#aabbcc', 'left');
        HUD.drawTextShadow(ctx, position + '/' + (CONFIG.aiCarCount + 1), 12, 38, 2, '#ffffff', 'left');

        // Stage progress (percentage) instead of lap counter
        var pct = Math.round(progress * 100);
        HUD.drawTextShadow(ctx, pct + '%', w - 12, 24, 2, '#ffffff', 'right');

        HUD.drawTextShadow(ctx, Util.formatTime(raceTime), w / 2, 38, 2, '#ffffff', 'center');

        // Stage progress bar (top area, below banner)
        var barX = 15;
        var barY = 58;
        var barW = w - 30;
        var barH = 4;
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.fillRect(barX, barY, barW, barH);
        ctx.fillStyle = c.ROT;
        ctx.fillRect(barX, barY, barW * progress, barH);

        // Bottom speed display
        var kmh = Math.round(speed / CONFIG.maxSpeed * CONFIG.topSpeedKmh);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.fillRect(0, CONFIG.height - 50, w, 50);
        ctx.fillStyle = c.ROT;
        ctx.fillRect(0, CONFIG.height - 50, w, 3);

        HUD.drawTextShadow(ctx, kmh + '', w / 2 - 30, CONFIG.height - 40, 4, '#ffffff', 'center');
        HUD.drawTextShadow(ctx, 'KMH', w / 2 + 50, CONFIG.height - 30, 2, '#aabbcc', 'left');

        // Tachometer bar
        var tacoBarW = w - 30;
        var tacoBarX = 15;
        var tacoBarY = CONFIG.height - 10;
        var fillPct = speed / CONFIG.maxSpeed;

        ctx.fillStyle = '#222';
        ctx.fillRect(tacoBarX, tacoBarY, tacoBarW, 5);

        var barGrad = ctx.createLinearGradient(tacoBarX, 0, tacoBarX + tacoBarW, 0);
        barGrad.addColorStop(0, '#22aa44');
        barGrad.addColorStop(0.6, '#eecc22');
        barGrad.addColorStop(0.85, '#ee4422');
        barGrad.addColorStop(1, '#ff2200');
        ctx.fillStyle = barGrad;
        ctx.fillRect(tacoBarX, tacoBarY, tacoBarW * fillPct, 5);
    },

    // ===== TITLE SCREEN =====
    renderTitle: function(frame) {
        var ctx = HUD.ctx;
        var w = CONFIG.width;
        var h = CONFIG.height;

        // Semi-transparent overlay
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, w, h);

        // Title banner
        ctx.fillStyle = 'rgba(0,0,0,0.8)';
        ctx.fillRect(0, 140, w, 130);
        ctx.fillStyle = CONFIG.colors.ROT;
        ctx.fillRect(0, 140, w, 4);
        ctx.fillRect(0, 266, w, 4);

        HUD.drawText(ctx, 'PRINZIP R', w / 2, 155, 4, CONFIG.colors.ROT, 'center');
        HUD.drawText(ctx, 'RACER', w / 2, 195, 6, '#ffffff', 'center');
        HUD.drawText(ctx, 'AIRCOOLED 911 STAGE', w / 2, 245, 2, '#aabbcc', 'center');

        // Flashing prompt
        if (Math.floor(frame / 25) % 2 === 0) {
            HUD.drawTextShadow(ctx, 'TAP TO RACE', w / 2, h * 0.78, 3, '#ffffff', 'center');
        }

        HUD.drawText(ctx, 'PRINZIPR.COM', w / 2, h * 0.90, 2, CONFIG.colors.ROT, 'center');

        HUD.renderCRT();
    },

    // ===== COUNTDOWN =====
    renderCountdown: function(count) {
        var ctx = HUD.ctx;
        var w = CONFIG.width;
        var h = CONFIG.height;

        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, h * 0.35, w, h * 0.2);

        var text = count > 0 ? '' + count : 'GO!';
        var color = count > 0 ? '#ffffff' : '#44ff44';
        HUD.drawTextShadow(ctx, text, w / 2, h * 0.4, 10, color, 'center');
    },

    // ===== CRASH RECOVERY =====
    // Simple flash overlay — 1 second, no countdown numbers needed
    renderCrashRecovery: function() {
        var ctx = HUD.ctx;
        var w = CONFIG.width;
        var h = CONFIG.height;

        ctx.fillStyle = 'rgba(255, 50, 50, 0.15)';
        ctx.fillRect(0, 0, w, h);

        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, h * 0.38, w, h * 0.12);

        HUD.drawTextShadow(ctx, 'CRASH!', w / 2, h * 0.4, 5, '#ff4444', 'center');
    },

    // ===== FINISH SCREEN =====
    renderFinish: function(position, raceTime, frame) {
        var ctx = HUD.ctx;
        var w = CONFIG.width;
        var h = CONFIG.height;

        ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
        ctx.fillRect(0, 0, w, h);

        ctx.fillStyle = CONFIG.colors.ROT;
        ctx.fillRect(0, 170, w, 5);
        ctx.fillRect(0, 310, w, 5);

        HUD.drawTextShadow(ctx, 'FINISH!', w / 2, 195, 6, '#ffffff', 'center');

        var posText = position + '. PLATZ';
        var posColor = position <= 3 ? '#ffdd44' : '#ffffff';
        HUD.drawTextShadow(ctx, posText, w / 2, 270, 4, posColor, 'center');
        HUD.drawTextShadow(ctx, 'ZEIT ' + Util.formatTime(raceTime), w / 2, 360, 3, '#ffffff', 'center');

        if (Math.floor(frame / 25) % 2 === 0) {
            HUD.drawTextShadow(ctx, 'TAP TO RACE AGAIN', w / 2, 550, 2, '#ffffff', 'center');
        }

        HUD.drawText(ctx, 'PRINZIPR.COM', w / 2, h * 0.90, 3, CONFIG.colors.ROT, 'center');
    },

    // ===== CRT SCANLINE OVERLAY =====
    renderCRT: function() {
        var ctx = HUD.ctx;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.03)';
        for (var y = 0; y < CONFIG.height; y += 3) {
            ctx.fillRect(0, y, CONFIG.width, 1);
        }
    }
};

export default HUD;
