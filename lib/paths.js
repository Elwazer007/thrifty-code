const os = require("os"), path = require("path");
// The only thing thrifty-code stores: which sessions were started with it, so `stats` can leave out normal ones.
const home = () => process.env.THRIFTY_CODE_HOME || path.join(os.homedir(), ".thrifty-code");
module.exports = { sessionsFile: () => path.join(home(), "sessions.jsonl") };
