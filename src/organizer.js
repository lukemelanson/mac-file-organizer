import { createReadStream, promises as fs } from 'fs';
import { join, basename, extname, resolve } from 'path';
import { createHash } from 'crypto';
import { homedir } from 'os';

export class Organizer {
  constructor(config) {
    this.config = config;
    this.downloadsFolderPath = this.expandPath(config.downloadsFolderPath);
    this.archiveBasePath = this.expandPath(config.archiveBasePath);
  }

  expandPath(path) {
    return path.replace('~', homedir());
  }

  log(message, isVerbose = true) {
    if (this.config.verbose || !isVerbose) {
      console.log(message);
    }
  }

  async organize() {
    try {
      await this.ensureArchiveDir();

      if (this.config.verbose) console.log('\n📂 Organizing files by type...');
      await this.sortFilesByType();

      if (this.config.duplicateHandling.enabled) {
        if (this.config.verbose) console.log('\n🔄 Finding and archiving duplicates...');
        await this.archiveDuplicates();
      }

      if (this.config.oldFileHandling.enabled) {
        if (this.config.verbose) console.log('\n📦 Finding and archiving old files...');
        await this.archiveOldFiles();
      }

      if (!this.config.dryRun) {
        console.log('\n✅ File organization complete!');
      } else {
        console.log('\n✅ Dry-run complete (no files were moved)');
      }
    } catch (error) {
      throw new Error(`Organization failed: ${error.message}`);
    }
  }

  async sortFilesByType() {
    const files = await fs.readdir(this.downloadsFolderPath);

    for (const file of files) {
      const filePath = join(this.downloadsFolderPath, file);
      const stats = await fs.stat(filePath);

      if (stats.isDirectory() || file.startsWith('.')) continue;

      const ext = extname(file).toLowerCase();
      const targetFolder = this.getTargetFolder(ext);

      if (targetFolder) {
        const targetPath = join(this.downloadsFolderPath, targetFolder);
        const destFile = join(targetPath, file);

        if (filePath === destFile) continue;

        if (!this.config.dryRun) {
          await fs.mkdir(targetPath, { recursive: true });
          await fs.rename(filePath, destFile);
          this.log(`  ✓ ${file} → ${targetFolder}/`);
        } else {
          this.log(`  [DRY-RUN] ${file} → ${targetFolder}/`);
        }
      }
    }
  }

  getTargetFolder(extension) {
    for (const [, rule] of Object.entries(this.config.organizationRules)) {
      if (rule.extensions.includes(extension)) {
        return rule.folder;
      }
    }
    return this.config.organizationRules.other.folder;
  }

  async findDuplicates() {
    const hashes = new Map();
    const duplicates = [];

    console.log('Scanning files for duplicates...\n');

    const files = await this.walkDir(this.downloadsFolderPath);

    for (const file of files) {
      const stats = await fs.stat(file);
      if (stats.isDirectory() || stats.size === 0) continue;

      const hash = await this.hashFile(file);
      const key = `${hash}-${stats.size}`;

      if (hashes.has(key)) {
        hashes.get(key).push(file);
        duplicates.push({
          hash,
          size: stats.size,
          files: hashes.get(key),
        });
      } else {
        hashes.set(key, [file]);
      }
    }

    if (duplicates.length === 0) {
      console.log('✅ No duplicates found!');
      return;
    }

    console.log(`Found ${duplicates.length} duplicate group(s):\n`);
    duplicates.forEach((group, idx) => {
      console.log(`${idx + 1}. Size: ${this.formatBytes(group.size)}`);
      group.files.forEach(f => console.log(`   - ${f}`));
      console.log('');
    });
  }

  async archiveDuplicates() {
    const hashes = new Map();
    const archiveFolder = join(this.archiveBasePath, this.config.duplicateHandling.archiveFolder);

    const files = await this.walkDir(this.downloadsFolderPath);

    for (const file of files) {
      if (file.includes(this.archiveBasePath)) continue;

      const stats = await fs.stat(file);
      if (stats.isDirectory() || stats.size === 0) continue;

      const hash = await this.hashFile(file);
      const key = `${hash}-${stats.size}`;

      if (hashes.has(key)) {
        if (!this.config.dryRun) {
          await fs.mkdir(archiveFolder, { recursive: true });
          const destFile = join(archiveFolder, basename(file));
          await fs.rename(file, destFile);
          this.log(`  ✓ Archived duplicate: ${basename(file)}`);
        } else {
          this.log(`  [DRY-RUN] Archive duplicate: ${basename(file)}`);
        }
      } else {
        hashes.set(key, file);
      }
    }
  }

  async findOldFiles() {
    const threshold = this.config.oldFileHandling.daysThreshold;
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - threshold);

    console.log(`Scanning for files older than ${threshold} days...\n`);

    const files = await this.walkDir(this.downloadsFolderPath);
    const oldFiles = [];

    for (const file of files) {
      if (this.shouldSkipPath(file)) continue;

      const stats = await fs.stat(file);
      if (stats.isDirectory()) continue;

      if (stats.mtime < cutoffDate) {
        oldFiles.push({
          path: file,
          modified: stats.mtime,
          size: stats.size,
        });
      }
    }

    if (oldFiles.length === 0) {
      console.log('✅ No old files found!');
      return;
    }

    console.log(`Found ${oldFiles.length} file(s) older than ${threshold} days:\n`);
    oldFiles.forEach(f => {
      console.log(`${basename(f.path)}`);
      console.log(`  Modified: ${f.modified.toLocaleDateString()}`);
      console.log(`  Size: ${this.formatBytes(f.size)}\n`);
    });
  }

  async archiveOldFiles() {
    const threshold = this.config.oldFileHandling.daysThreshold;
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - threshold);
    const archiveFolder = join(this.archiveBasePath, this.config.oldFileHandling.archiveFolder);

    const files = await this.walkDir(this.downloadsFolderPath);

    for (const file of files) {
      if (this.shouldSkipPath(file)) continue;

      const stats = await fs.stat(file);
      if (stats.isDirectory()) continue;

      if (stats.mtime < cutoffDate) {
        if (!this.config.dryRun) {
          await fs.mkdir(archiveFolder, { recursive: true });
          const destFile = join(archiveFolder, basename(file));
          await fs.rename(file, destFile);
          this.log(`  ✓ Archived old file: ${basename(file)}`);
        } else {
          this.log(`  [DRY-RUN] Archive old file: ${basename(file)}`);
        }
      }
    }
  }

  shouldSkipPath(filePath) {
    const { skipFolders } = this.config.oldFileHandling;
    return skipFolders.some(skip => filePath.includes(join(this.downloadsFolderPath, skip)));
  }

  async walkDir(dir) {
    const files = [];
    const entries = await fs.readdir(dir);

    for (const entry of entries) {
      const path = join(dir, entry);
      const stats = await fs.stat(path);

      if (stats.isDirectory()) {
        if (!entry.startsWith('.')) {
          files.push(...await this.walkDir(path));
        }
      } else {
        files.push(path);
      }
    }

    return files;
  }

  async hashFile(filePath) {
    return new Promise((resolve, reject) => {
      const hash = createHash('sha256');
      const stream = createReadStream(filePath);

      stream.on('data', data => hash.update(data));
      stream.on('end', () => resolve(hash.digest('hex')));
      stream.on('error', reject);
    });
  }

  async ensureArchiveDir() {
    if (!this.config.dryRun) {
      await fs.mkdir(this.archiveBasePath, { recursive: true });
    }
  }

  formatBytes(bytes) {
    const sizes = ['B', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 B';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  }
}
