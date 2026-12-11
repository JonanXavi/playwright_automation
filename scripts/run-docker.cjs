const { spawnSync } = require('node:child_process');
const console = require('node:console');
const { mkdirSync, mkdtempSync } = require('node:fs');
const { basename, join } = require('node:path');
const process = require('node:process');

function runSuite(name, service) {
    const { status, signal, error } = spawnSync('docker', ['compose', 'run', '--rm', service], { stdio: 'inherit' });
    const exitCode = status ?? 1;
    const detail = error?.message ?? signal;
    if (detail) {
        console.error(`${name}: ${detail}`);
    }
    console.log(`${name} finished with exit code ${exitCode}`);
    return exitCode;
}

if (process.argv.includes('--isolated')) {
    mkdirSync('allure-results', { recursive: true });
    const directory = mkdtempSync(join('allure-results', '.docker-run-'));
    process.env.DOCKER_ALLURE_RESULTS_DIR = `./allure-results/${basename(directory)}`;
    console.log(`Allure results directory: ${process.env.DOCKER_ALLURE_RESULTS_DIR}`);
}

const uiStatus = runSuite('UI', 'tests-ui');
const apiStatus = runSuite('API', 'tests-api');
process.exitCode = uiStatus || apiStatus;
