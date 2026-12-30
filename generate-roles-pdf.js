import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// Preserve the original command while sharing the website’s role catalogue.
const script = fileURLToPath(new URL('./scripts/volunteer_guide.py', import.meta.url));
execFileSync(process.env.PYTHON || 'python3', [script], { stdio: 'inherit' });
