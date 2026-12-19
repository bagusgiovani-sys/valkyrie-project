const fs = require('node:fs');
const { decks, images } = JSON.parse(fs.readFileSync('src/data.json', 'utf8'));
const missingMappings = [...new Set(decks.flat().map(slide => slide.art).filter(key => !images[key]))];
const missingFiles = Object.values(images).filter(path => !fs.existsSync(`website/${path}`));
console.log('Slide counts:', decks.map(deck => deck.length).join(', '));
console.log('Missing image mappings:', missingMappings.join(', ') || 'none');
console.log('Missing image files:', missingFiles.join(', ') || 'none');
console.log('Production asset copied:', fs.existsSync('dist/website/' + images.lesson6_11));
