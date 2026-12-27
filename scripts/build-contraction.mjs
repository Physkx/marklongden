import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';

const ROOT = join(import.meta.dirname, '..');
const PACKAGE_DIR = join(ROOT, 'blood', 'contraction');
const OUT_WASM = join(ROOT, 'src', 'lib', 'contraction', 'contraction.wasm');
const HOME = homedir();

const bloodBin = process.env.BLOOD ?? (existsSync(join(HOME, '.blood', 'bin', 'blood')) ? join(HOME, '.blood', 'bin', 'blood') : 'blood');
const wasiBin = join(HOME, '.local', 'opt', 'wasi-sdk-35.0-x86_64-linux', 'bin');
const env = {
	...process.env,
	BLOOD_CC: process.env.BLOOD_CC ?? (existsSync(join(wasiBin, 'clang')) ? join(wasiBin, 'clang') : undefined),
	BLOOD_WASM_LD: process.env.BLOOD_WASM_LD ?? (existsSync(join(wasiBin, 'wasm-ld')) ? join(wasiBin, 'wasm-ld') : undefined)
};

function run(args) {
	execFileSync(bloodBin, args, { cwd: PACKAGE_DIR, env, stdio: 'inherit' });
}

mkdirSync(dirname(OUT_WASM), { recursive: true });
run(['load', '.']);
run(['check', '.']);
run(['lint', '.']);
run(['test', '--engine', 'vm', '.']);
run(['build', 'contraction', '--emit', 'cdylib', '--target', 'wasm32-unknown-unknown', '-o', OUT_WASM]);
