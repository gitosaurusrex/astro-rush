// Same board-only planner in both runs. Report each live-spire count separately.
// node tools/hex-sim/progression.js [3|4] [missions]
'use strict';
const { run } = require('./tactics.js');
function progression(startAt, n) {
  const result = run('board',n,{startAt, bySpire:true});
  return { ...result, startAt };
}
module.exports = { progression };
if (require.main === module) {
  console.log(JSON.stringify(progression(Number(process.argv[2] || 4), Number(process.argv[3] || 2000)), null, 2));
}
