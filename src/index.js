#!/usr/bin/env node

import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readFileSync } from 'fs';
import { Organizer } from './organizer.js';
import { ConfigManager } from './config-manager.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = dirname(__dirname);

const args = process.argv.slice(2);
const command = args[0] || 'help';
const flags = args.slice(1);

const isDryRun = flags.includes('--dry-run');
const isVerbose = flags.includes('--verbose') || !flags.includes('--quiet');

async function main() {
  try {
    const configPath = join(projectRoot, 'config.json');
    const config = JSON.parse(readFileSync(configPath, 'utf-8'));

    if (isDryRun) {
      config.dryRun = true;
    }

    config.verbose = isVerbose;

    const organizer = new Organizer(config);

    switch (command) {
      case 'organize':
        console.log('🗂️  Starting file organization...\n');
        await organizer.organize();
        break;

      case 'duplicates':
        console.log('🔍 Scanning for duplicates...\n');
        await organizer.findDuplicates();
        break;

      case 'old':
        console.log('📅 Scanning for old files...\n');
        await organizer.findOldFiles();
        break;

      case 'config':
        ConfigManager.displayConfig(config);
        break;

      case 'help':
      default:
        printHelp();
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

function printHelp() {
  console.log(`
🗂️  Mac File Organizer

Usage: node src/index.js [command] [options]

Commands:
  organize          Auto-sort files, find & archive duplicates and old files
  duplicates        Scan for duplicate files only
  old               Scan for old files only (90+ days)
  config            Display current configuration
  help              Show this help message

Options:
  --dry-run         Preview changes without actually moving files
  --verbose         Show detailed output (default)
  --quiet           Suppress non-essential output

Examples:
  npm run start                    # Run full organization
  npm run dry-run                  # Preview what would happen
  npm run find-duplicates          # Find duplicates only
  npm run find-old                 # Find old files only

Setup scheduled runs:
  macOS (launchd):   See SCHEDULING.md for setup instructions
  Cron:              0 2 * * 0 cd /path/to/organizer && npm run start
  `);
}

main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
