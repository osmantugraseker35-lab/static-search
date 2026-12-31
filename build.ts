import { build } from 'esbuild';

await build({ entryPoints: { arabul: 'src/ui/element.ts' }, outdir: 'dist', bundle: true, minify: true, format: 'esm', target: 'es2022' });
await build({ entryPoints: { cli: 'src/cli.ts' }, outdir: 'dist', bundle: true, format: 'esm', platform: 'node', target: 'node22', external: ['parse5'] });
