const { spawnSync } = require('node:child_process');
const console = require('node:console');
const { existsSync, mkdirSync, mkdtempSync, readdirSync } = require('node:fs');
const { basename, join } = require('node:path');
const process = require('node:process');

function runStep(name, args) {
    const { status, signal, error } = spawnSync('docker', ['compose', ...args], { stdio: 'inherit' });
    const exitCode = status ?? 1;
    const detail = error?.message ?? signal;
    if (detail) {
        console.error(`${name}: ${detail}`);
    }
    console.log(`${name} finished with exit code ${exitCode}`);
    return exitCode;
}

function isolateResults() {
    mkdirSync('allure-results', { recursive: true });
    const directory = mkdtempSync(join('allure-results', '.docker-run-'));
    process.env.DOCKER_ALLURE_RESULTS_DIR = `./allure-results/${basename(directory)}`;
    console.log(`Allure results directory: ${process.env.DOCKER_ALLURE_RESULTS_DIR}`);
}

function main() {
    const fullRun = process.argv.includes('--full');
    if (fullRun) {
        const preparationStatus = runStep('Docker shutdown', ['down']) || runStep('Docker build', ['build']);
        if (preparationStatus) return preparationStatus;
    }
    if (fullRun || process.argv.includes('--isolated')) isolateResults();

    const uiStatus = runStep('UI', ['run', '--rm', 'tests-ui']);
    const apiStatus = runStep('API', ['run', '--rm', 'tests-api']);
    const suiteStatus = uiStatus || apiStatus;
    if (!fullRun) return suiteStatus;

    const results = readdirSync(process.env.DOCKER_ALLURE_RESULTS_DIR, { withFileTypes: true });
    if (!results.some((entry) => entry.isFile() && entry.name.endsWith('-result.json'))) {
        console.error('Allure report: neither suite produced test results');
        return suiteStatus || 1;
    }

    const reportStatus = runStep('Allure report', ['run', '--rm', 'report']);
    if (reportStatus) return suiteStatus || reportStatus;
    if (!existsSync('allure-report/index.html')) {
        console.error('Allure report: allure-report/index.html was not generated');
        return suiteStatus || 1;
    }

    const serverStatus = runStep('Allure server', ['up', '-d', 'serve']);
    return suiteStatus || serverStatus;
}

process.exitCode = main();
