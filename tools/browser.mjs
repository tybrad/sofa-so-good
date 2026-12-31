// Finds Google Chrome on this machine and starts it with a pretend microphone.
import { chromium } from 'playwright-core'; import fs from 'fs';
export const BASE = process.env.BASE || 'http://localhost:8100';
const CHROME = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find(p => p && fs.existsSync(p));
export const launch = () => chromium.launch({ executablePath:CHROME, args:['--no-sandbox', '--mute-audio', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required', '--disable-background-timer-throttling', '--disable-renderer-backgrounding'] });
