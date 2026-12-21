const fs = require('fs');

/** Sets KEY=value in an env file, replacing an existing line, without printing the value. */
function setEnvValue(file, key, value) {
  const lines = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n') : [];
  const index = lines.findIndex(line => line.startsWith(`${key}=`));
  if (index >= 0) lines[index] = `${key}=${value}`;
  else lines.push(`${key}=${value}`);
  fs.writeFileSync(
    file,
    lines
      .filter((line, i) => line !== '' || i < lines.length - 1)
      .join('\n')
      .replace(/\n*$/, '\n')
  );
}

module.exports = { setEnvValue };
