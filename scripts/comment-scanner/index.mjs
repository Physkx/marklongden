import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const read = (name) => readFileSync(new URL(name, import.meta.url));

const files = [".gitattributes", "LICENSES.txt", "README.md", "index.mjs", "scanner.wasm"];
const sums = files.map((name) => `${createHash("sha256").update(read(name)).digest("hex")}  ${name}\n`).join("");
if (sums !== read("SHA256SUMS").toString()) {
  throw new Error("comment-scanner does not match its release. Copy the whole folder again from home-hub.");
}

const module = new WebAssembly.Module(read("scanner.wasm"));
const languages = [/\.[cm]?js$/, /\.jsx$/, /\.d\.[cm]?ts$/, /\.[cm]?ts$/, /\.tsx$/];
const imports = { loader: { out_of_time: () => performance.now() > deadline } };
let instance;
let deadline;

function run(bytes, language, recover) {
  instance ??= new WebAssembly.Instance(module, imports).exports;
  deadline = performance.now() + 10_000;
  const { memory, reserve, scan } = instance;
  const target = reserve(bytes.length);
  new Uint8Array(memory.buffer, target, bytes.length).set(bytes);
  const report = scan(language, recover);
  const [numbers, numbersLength, message, messageLength] = new Uint32Array(memory.buffer, report, 4);
  return {
    numbers: Array.from(new Uint32Array(memory.buffer, numbers, numbersLength)),
    message: new TextDecoder().decode(new Uint8Array(memory.buffer, message, messageLength)),
  };
}

export function scanComments(file, source, { recover = false } = {}) {
  const language = languages.findIndex((pattern) => pattern.test(file));
  if (language < 0) throw new TypeError(`${file} is not a JavaScript or TypeScript file`);
  let result;
  try {
    result = run(new TextEncoder().encode(source), language, recover);
  } catch (cause) {
    instance = undefined;
    throw new Error(`${file} could not be scanned`, { cause });
  }
  const { numbers, message } = result;
  if (message) throw new SyntaxError(`${file}:${message}`);
  return Array.from({ length: numbers.length / 4 }, (_, index) => {
    const [start, end, line, column] = numbers.slice(index * 4, index * 4 + 4);
    return { start, end, line, column };
  });
}
