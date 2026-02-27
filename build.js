const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const crypto = require('crypto');

console.log('Ensuring dependencies are installed...');
try {
    require.resolve('terser');
    require.resolve('clean-css');
} catch (e) {
    console.log('Installing terser and clean-css...');
    execSync('npm install terser clean-css --no-save', { stdio: 'inherit' });
}

const Terser = require('terser');
const CleanCSS = require('clean-css');

async function build() {
    const srcDir = path.join(__dirname, 'src');
    const distDir = path.join(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
        console.log('Cleaning /dist directory...');
        fs.rmSync(distDir, { recursive: true, force: true });
    }
    fs.mkdirSync(distDir);

    const hash = crypto.randomBytes(3).toString('hex');

    console.log('\nMinifying CSS...');
    const cssFileTarget = `styles.${hash}.css`;
    const cssContent = fs.readFileSync(path.join(srcDir, 'styles.css'), 'utf8');
    const minifiedCss = new CleanCSS({}).minify(cssContent).styles;
    fs.writeFileSync(path.join(distDir, cssFileTarget), minifiedCss);
    console.log(`✓ Saved minified ${cssFileTarget} to /dist`);

    console.log('\nMinifying JS...');
    const jsFileTarget = `script.${hash}.js`;
    const jsContent = fs.readFileSync(path.join(srcDir, 'script.js'), 'utf8');
    const minifiedJs = await Terser.minify(jsContent);
    fs.writeFileSync(path.join(distDir, jsFileTarget), minifiedJs.code);
    console.log(`✓ Saved minified ${jsFileTarget} to /dist`);

    console.log('\nProcessing HTML and other assets...');
    let htmlContent = fs.readFileSync(path.join(srcDir, 'index.html'), 'utf8');
    htmlContent = htmlContent.replace(/styles(\.[a-fA-F0-9]+)?\.css/g, cssFileTarget);
    htmlContent = htmlContent.replace(/script(\.[a-fA-F0-9]+)?\.js/g, jsFileTarget);
    fs.writeFileSync(path.join(distDir, 'index.html'), htmlContent);

    // Copy static assets
    for (const file of ['favicon.svg', 'site.webmanifest']) {
        fs.copyFileSync(path.join(srcDir, file), path.join(distDir, file));
    }
    console.log('✓ Static assets copied.');

    console.log('✓ Assets processed.');
    console.log('\nBuild complete! You can deploy the contents of the "/dist" folder.');
}

build().catch(console.error);
