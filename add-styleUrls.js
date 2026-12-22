const fs = require('fs');
const path = require('path');

const COMPONENT_DIR = './src/app'; // Adjust if your components are in a different folder

function processComponents(directory) {
  const files = fs.readdirSync(directory);

  files.forEach((file) => {
    const fullPath = path.join(directory, file);
    const stats = fs.statSync(fullPath);

    if (stats.isDirectory()) {
      processComponents(fullPath); // Recurse into subdirectories
    } else if (file.endsWith('.component.ts')) {
      const cssFilePath = fullPath.replace('.component.ts', '.component.scss');
      const tsFileContent = fs.readFileSync(fullPath, 'utf-8');

      // Add styleUrls to the @Component decorator if missing
      if (!tsFileContent.includes('styleUrls')) {
        const updatedContent = tsFileContent.replace(
          '@Component({',
          `@Component({\n  styleUrls: ['./${path.basename(cssFilePath)}'],`
        );
        fs.writeFileSync(fullPath, updatedContent, 'utf-8');
        console.log(`Updated styleUrls in: ${fullPath}`);
      }

      // Create the .css file if it doesn't exist
      if (!fs.existsSync(cssFilePath)) {
        fs.writeFileSync(cssFilePath, '/* Add your styles here */', 'utf-8');
        console.log(`Created CSS file: ${cssFilePath}`);
      }
    }
  });
}

processComponents(COMPONENT_DIR);
console.log('Completed adding styleUrls and creating CSS files!');
