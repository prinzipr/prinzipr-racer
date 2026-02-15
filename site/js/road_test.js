// Minimal test: does a simple object export work?
import CONFIG from './config.js';
import Util from './utils.js';

console.log('road_test: CONFIG loaded, width=' + CONFIG.width);
console.log('road_test: Util loaded, clamp=' + typeof Util.clamp);

var TestRoad = {
    hello: function() { return 'world'; }
};

console.log('road_test: TestRoad defined');
console.log('road_test: hello=' + TestRoad.hello());

export default TestRoad;
