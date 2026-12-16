import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

const args = new Set(process.argv.slice(2));
const isDryRun = args.has('--dry-run');
const skipBuild = args.has('--skip-build');

const remoteName = process.env.GH_PAGES_REMOTE || 'origin';
const targetBranch = process.env.GH_PAGES_BRANCH || 'gh-pages';

function runGit(gitArgs, options = {}) {
  return execFileSync('git', gitArgs, {
    cwd: rootDir,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    ...options,
  }).trim();
}

function parseGitHubRepo(remoteUrl) {
  const httpsMatch = remoteUrl.match(
    /github\.com[:/]([^/]+)\/([^/.]+(?:\.github\.io)?)(?:\.git)?$/i
  );
  if (!httpsMatch) return null;
  return {
    owner: httpsMatch[1],
    repo: httpsMatch[2],
  };
}

function resolveDeployConfig() {
  const cnamePath = path.join(rootDir, 'public', 'CNAME');
  let remoteUrl = '';
  try {
    remoteUrl = runGit(['remote', 'get-url', remoteName]);
  } catch {
    throw new Error(
      `Git remote "${remoteName}" is not configured. Add it with: git remote add origin <repo-url>`
    );
  }

  const parsed = parseGitHubRepo(remoteUrl);
  let basePath = process.env.VITE_BASE_PATH || '';
  let siteUrl = process.env.VITE_SITE_URL || '';

  if (!basePath || !siteUrl) {
    if (fs.existsSync(cnamePath)) {
      const domain = fs.readFileSync(cnamePath, 'utf8').trim().split(/\r?\n/)[0]?.trim();
      if (domain) {
        basePath = basePath || '/';
        siteUrl = siteUrl || `https://${domain}/`;
      }
    }
  }

  if ((!basePath || !siteUrl) && parsed) {
    const ownerLower = parsed.owner.toLowerCase();
    const repoLower = parsed.repo.toLowerCase();
    const isRootUserSite =
      repoLower === `${ownerLower}.github.io` || repoLower.endsWith('.github.io');

    if (isRootUserSite) {
      basePath = basePath || '/';
      siteUrl = siteUrl || `https://${repoLower}/`;
    } else {
      basePath = basePath || `/${parsed.repo}/`;
      siteUrl = siteUrl || `https://${ownerLower}.github.io/${parsed.repo}/`;
    }
  }

  basePath = basePath || '/';
  if (!basePath.startsWith('/')) basePath = `/${basePath}`;
  if (!basePath.endsWith('/')) basePath = `${basePath}/`;

  siteUrl = siteUrl || `https://pdf-pilot.github.io${basePath}`;
  if (!siteUrl.endsWith('/')) siteUrl = `${siteUrl}/`;

  return { remoteUrl, basePath, siteUrl };
}

function main() {
  const { remoteUrl, basePath, siteUrl } = resolveDeployConfig();

  console.log(`Remote      : ${remoteName} (${remoteUrl})`);
  console.log(`Branch      : ${targetBranch}`);
  console.log(`VITE_BASE   : ${basePath}`);
  console.log(`VITE_SITE   : ${siteUrl}`);
  console.log(`Mode        : ${isDryRun ? 'DRY RUN (no remote push)' : 'LIVE DEPLOY'}`);

  if (!skipBuild) {
    console.log('\nRunning production build...');
    const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
    const res = spawnSync(npmCmd, ['run', 'build'], {
      cwd: rootDir,
      stdio: 'inherit',
      shell: process.platform === 'win32',
      env: {
        ...process.env,
        VITE_BASE_PATH: basePath,
        VITE_SITE_URL: siteUrl,
      },
    });
    if (res.status !== 0) {
      process.exit(res.status || 1);
    }
  }

  if (!fs.existsSync(distDir)) {
    throw new Error('dist/ folder does not exist.');
  }

  // Guarantee .nojekyll exists so Jekyll never filters nested assets/folders.
  const nojekyllPath = path.join(distDir, '.nojekyll');
  if (!fs.existsSync(nojekyllPath)) {
    fs.writeFileSync(nojekyllPath, '', 'utf8');
  }

  const gitDir = path.resolve(rootDir, runGit(['rev-parse', '--git-dir']));
  const tmpIndex = path.join(
    os.tmpdir(),
    `pdf-pilot-gh-pages-${process.pid}-${Date.now()}.idx`
  );

  try {
    const gitEnv = {
      ...process.env,
      GIT_INDEX_FILE: tmpIndex,
    };

    execFileSync(
      'git',
      ['-c', 'core.autocrlf=false', '--git-dir', gitDir, '--work-tree', distDir, 'add', '-f', '-A', '.'],
      { cwd: distDir, env: gitEnv, stdio: 'pipe' }
    );

    const fileListRaw = execFileSync(
      'git',
      ['--git-dir', gitDir, 'ls-files'],
      { cwd: rootDir, env: gitEnv, encoding: 'utf8' }
    );
    const stagedCount = fileListRaw.split(/\r?\n/).filter(Boolean).length;

    const treeSha = execFileSync(
      'git',
      ['--git-dir', gitDir, 'write-tree'],
      { cwd: rootDir, env: gitEnv, encoding: 'utf8' }
    ).trim();

    const commitMsg = `Deploy PDF Pilot to ${targetBranch} (${new Date().toISOString()})`;
    const commitSha = execFileSync(
      'git',
      ['--git-dir', gitDir, 'commit-tree', treeSha, '-m', commitMsg],
      { cwd: rootDir, env: gitEnv, encoding: 'utf8' }
    ).trim();

    console.log(`\nPrepared ${targetBranch} orphan commit ${commitSha.slice(0, 8)} (${stagedCount} files).`);

    if (isDryRun) {
      console.log('Dry run complete; skipping git push.');
      return;
    }

    console.log(`Pushing to ${remoteName} (${targetBranch})...`);
    execFileSync(
      'git',
      ['--git-dir', gitDir, 'push', remoteName, `${commitSha}:refs/heads/${targetBranch}`, '--force'],
      { cwd: rootDir, stdio: 'inherit' }
    );

    console.log(`\nDeployed successfully! Live URL (once GitHub Pages updates): ${siteUrl}`);
  } finally {
    if (fs.existsSync(tmpIndex)) {
      fs.unlinkSync(tmpIndex);
    }
  }
}

main();
