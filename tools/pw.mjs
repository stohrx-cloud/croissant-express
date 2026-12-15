import { createRequire } from 'module';
const require = createRequire(process.env.LOCALAPPDATA.replace(/\\/g,'/') + '/npm-cache/_npx/9833c18b2d85bc59/node_modules/');
export const { chromium, webkit } = require('playwright');
