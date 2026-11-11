const fs = require('fs');

const transcriptPath = '/Users/dilmurodkhamidov/.gemini/antigravity-ide/brain/73eda3bd-ada2-41fa-9884-9bef31e90463/.system_generated/logs/transcript_full.jsonl';
const lines = fs.readFileSync(transcriptPath, 'utf8').split('\n');

for (const line of lines) {
  if (!line) continue;
  try {
    const obj = JSON.parse(line);
    if (obj.type === 'USER_INPUT') {
      const content = obj.content;
      // Split content into blocks by <!doctype html>
      const parts = content.split('<!doctype html>');
      if (parts.length > 1) {
        fs.writeFileSync('./store.html', '<!doctype html>' + parts[1]);
        if (parts.length > 2) {
          fs.writeFileSync('./admin.html', '<!doctype html>' + parts[2]);
        }
      }
      break;
    }
  } catch (e) {
    // ignore
  }
}
console.log('Done!');
