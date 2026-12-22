// Vitest global setup: compiles content/ into public/content/ once, before any test file runs. Test files that read
// the compiled content must not rebuild it themselves: build-content.ts empties public/content first, so a rebuild in
// one file while another reads it made reads fail at random (missing pack files) on CI.
import { execSync } from 'node:child_process';
import path from 'node:path';

export default function setup() {
  execSync('npx tsx scripts/build-content.ts', { cwd: path.resolve(import.meta.dirname, '..'), stdio: 'pipe' });
}
