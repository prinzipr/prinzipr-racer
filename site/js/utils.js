// utils.js — Math helpers (ES module, projection removed — Three.js handles that)

var Util = {
    clamp: function(value, min, max) {
        return Math.max(min, Math.min(max, value));
    },

    lerp: function(a, b, t) {
        return a + (b - a) * t;
    },

    easeIn: function(a, b, percent) {
        return a + (b - a) * Math.pow(percent, 2);
    },

    easeOut: function(a, b, percent) {
        return a + (b - a) * (1 - Math.pow(1 - percent, 2));
    },

    easeInOut: function(a, b, percent) {
        return a + (b - a) * ((-Math.cos(percent * Math.PI) / 2) + 0.5);
    },

    // Check overlap between two horizontal spans (for collision)
    overlap: function(x1, w1, x2, w2, percent) {
        var half = (percent || 1) / 2;
        var min1 = x1 - (w1 * half);
        var max1 = x1 + (w1 * half);
        var min2 = x2 - (w2 * half);
        var max2 = x2 + (w2 * half);
        return !((max1 < min2) || (min1 > max2));
    },

    randomInt: function(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },

    randomChoice: function(arr) {
        return arr[Math.floor(Math.random() * arr.length)];
    },

    // Format time as M:SS.ms
    formatTime: function(seconds) {
        var mins = Math.floor(seconds / 60);
        var secs = Math.floor(seconds % 60);
        var ms = Math.floor((seconds % 1) * 100);
        return mins + ':' + (secs < 10 ? '0' : '') + secs + '.' + (ms < 10 ? '0' : '') + ms;
    }
};

export default Util;
