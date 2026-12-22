// Sella el SHA del commit en build-id.txt — vigilancia de publicación de OrigenLab.
//
// Sin este fichero, el barrido (OBSIDIAN/GITHUB-ACTIONS/_scripts/barrido-publicacion.py)
// no puede saber si el dominio está sirviendo el último commit: este repo era uno
// de los once puntos ciegos del portafolio hasta el 2026-11-30.
//
// Toma el SHA del entorno de CI cuando existe (Cloudflare Pages, Workers Builds o
// GitHub Actions) y cae a git en los builds locales.
import { execSync } from 'node:child_process';
import { existsSync, writeFileSync } from 'node:fs';

const sha = process.env.CF_PAGES_COMMIT_SHA
  || process.env.WORKERS_CI_COMMIT_SHA
  || process.env.GITHUB_SHA
  || execSync('git rev-parse HEAD').toString().trim();

if (!/^[a-f0-9]{40}$/.test(sha)) throw new Error('SHA de build inválido');
const dir = existsSync('dist/client') ? 'dist/client' : 'dist';
writeFileSync(`${dir}/build-id.txt`, sha + '\n');
console.log(`build-id sellado en ${dir}:`, sha);
