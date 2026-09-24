const fs = require('fs');

const regex = /(^|[\s>\"\'\-\(])نوا([\s<\.\,\:\;\"\'\-\)]|$)/g;

function replaceInFile(file) {
  const content = fs.readFileSync(file, 'utf8');
  if (content.match(regex)) {
    let newContent = content.replace(regex, '$1حضورک$2');
    newContent = newContent.replace(regex, '$1حضورک$2');
    fs.writeFileSync(file, newContent, 'utf8');
    console.log('Updated', file);
  }
}

const files = require('child_process').execSync('dir /s /b *.tsx *.ts', {encoding: 'utf8'}).split('\r\n').filter(l => l && !l.includes('node_modules') && !l.includes('.next'));

files.forEach(replaceInFile);
