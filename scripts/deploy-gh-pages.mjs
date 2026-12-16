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
  if (
    !fs.existsSync(path.join(distDir, 'sitemap.xml')) ||
    !fs.existsSync(path.join(distDir, 'robots.txt'))
  ) {
    throw new Error(
      'dist/ is missing prerendered SEO files (sitemap.xml / robots.txt). Run full "npm run build" first.'
    );
  }

  // Guarantee .nojekyll exists so Jekyll never filters nested assets/folders.
  const nojekyllPath = path.join(distDir, '.nojekyll');
  if (!fs.existsSync(nojekyllPath)) {
    fs.writeFileSync(nojekyllPath, '', 'utf8');
  }

  const userName =
    (() => {
      try {
        return runGit(['config', '--get', 'user.name']);
      } catch {
        return '';
      }
    })() || 'PDF Pilot Deploy';
  const userEmail =
    (() => {
      try {
        return runGit(['config', '--get', 'user.email']);
      } catch {
        return '';
      }
    })() || 'deploy@pdf-pilot.github.io';

  const tmpRepo = fs.mkdtempSync(path.join(os.tmpdir(), 'pdf-pilot-gh-pages-'));

  try {
    fs.cpSync(distDir, tmpRepo, { recursive: true });

    const runTmpGit = (gitArgs) =>
      execFileSync('git', gitArgs, {
        cwd: tmpRepo,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
      }).trim();

    runTmpGit(['init', '-b', targetBranch]);
    runTmpGit(['config', 'core.autocrlf', 'false']);
    runTmpGit(['config', 'user.name', userName]);
    runTmpGit(['config', 'user.email', userEmail]);
    runTmpGit(['add', '-A']);

    const stagedCount = runTmpGit(['ls-files']).split(/\r?\n/).filter(Boolean).length;
    const commitMsg = `Deploy PDF Pilot to ${targetBranch} (${new Date().toISOString()})`;
    runTmpGit(['commit', '-m', commitMsg]);
    const commitSha = runTmpGit(['rev-parse', '--short', 'HEAD']);

    console.log(`\nPrepared ${targetBranch} orphan commit ${commitSha} (${stagedCount} files).`);

    if (isDryRun) {
      console.log('Dry run complete; skipping git push.');
      return;
    }

    console.log(`Pushing to ${remoteName} (${targetBranch})...`);
    execFileSync(
      'git',
      ['push', remoteUrl, `HEAD:refs/heads/${targetBranch}`, '--force'],
      { cwd: tmpRepo, stdio: 'inherit' }
    );

    console.log(`\nDeployed successfully! Live URL (once GitHub Pages updates): ${siteUrl}`);
  } finally {
    fs.rmSync(tmpRepo, { recursive: true, force: true });
  }
}

main();
