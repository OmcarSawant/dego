#!/usr/bin/env node

/**
 * Script to convert all CommonJS files to ES modules
 * Run with: node convert-to-esm.js
 */

import { readFileSync, writeFileSync, readdirSync, statSync } from 'fs';
import { join, extname } from 'path';

const convertFile = (filePath) => {
    let content = readFileSync(filePath, 'utf8');

    // Convert require statements
    content = content.replace(/const\s+(\{[^}]+\}|\w+)\s*=\s*require\(['"]([^'"]+)['"]\);?/g, (match, varName, modulePath) => {
        // Add .js extension if it's a local import
        if (modulePath.startsWith('./') || modulePath.startsWith('../')) {
            if (!modulePath.endsWith('.js') && !modulePath.endsWith('.json')) {
                modulePath += '.js';
            }
        }
        return `import ${varName} from '${modulePath}';`;
    });

    // Convert module.exports
    content = content.replace(/module\.exports\s*=\s*(\w+);?/g, 'export default $1;');
    content = content.replace(/module\.exports\s*=\s*\{([^}]+)\};?/g, 'export { $1 };');

    // Convert exports.something
    content = content.replace(/exports\.(\w+)\s*=\s*/g, 'export const $1 = ');

    writeFileSync(filePath, content, 'utf8');
    console.log(`✅ Converted: ${filePath}`);
};

const processDirectory = (dir) => {
    const files = readdirSync(dir);

    files.forEach(file => {
        const filePath = join(dir, file);
        const stat = statSync(filePath);

        if (stat.isDirectory()) {
            processDirectory(filePath);
        } else if (extname(file) === '.js') {
            convertFile(filePath);
        }
    });
};

// Start conversion
console.log('🔄 Converting files to ES modules...\n');
processDirectory('./src');
console.log('\n✅ Conversion complete!');
