// SessionStart hook: remembers this session's transcript path. Prints nothing and never blocks a session.
const fs = require("fs"), path = require("path"), { sessionsFile } = require("./paths");
try {
  const { transcript_path } = JSON.parse(fs.readFileSync(0, "utf8"));
  if (transcript_path) {
    fs.mkdirSync(path.dirname(sessionsFile()), { recursive: true });
    fs.appendFileSync(sessionsFile(), JSON.stringify({ at: new Date().toISOString(), transcript: transcript_path }) + "\n");
  }
} catch {}
