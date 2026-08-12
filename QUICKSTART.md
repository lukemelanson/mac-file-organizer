# Quick Start Guide

## 1. Clone & Setup (2 minutes)

```bash
git clone https://github.com/yourusername/mac-file-organizer.git
cd mac-file-organizer
npm install
```

## 2. Test It (1 minute)

```bash
npm run dry-run
```

Preview what it would do (no files moved).

If that looks good:

```bash
npm run start
```

## 3. Customize (5 minutes)

Edit `config.json` to adjust:
- Which folder to organize (`downloadsFolderPath`)
- Days before files are "old" (`daysThreshold`)
- File type categories (`organizationRules`)

## 4. Schedule It (5 minutes)

Follow [SCHEDULING.md](SCHEDULING.md) to set up automatic runs via launchd.

## Available Commands

```bash
npm run start              # Full organization + duplicates + archive old
npm run dry-run            # Preview without moving files
npm run organize           # Sort by type only
npm run find-duplicates    # Scan for duplicates only
npm run find-old           # Scan for old files only
npm run config             # Show current settings
```

---

**Next:** Read [SCHEDULING.md](SCHEDULING.md) to automate runs!
