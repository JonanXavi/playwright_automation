const process = require('node:process');

const [, , profile] = process.argv;
process.env.ENVIRONMENT = profile;
process.argv.splice(2, 1);

require('@playwright/test/cli');
