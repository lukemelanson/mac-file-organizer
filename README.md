# Mac File Organizer

A lightweight Node.js CLI tool that automatically organizes your macOS Downloads folder by file type, finds and archives duplicate files, and archives old files based on a configurable schedule.

## Features

✅ **Auto-organize by file type** — Sorts files into folders (Images, Documents, Videos, Audio, Code, Archives, Other)  
✅ **Find duplicates** — Uses SHA-256 hashing to find exact duplicates across your Downloads folder  
✅ **Archive old files** — Moves files older than 90 days (configurable) to an archive folder  
✅ **Dry-run mode** — Preview changes before they're applied  
✅ **Scheduled automation** — Set up to run daily/weekly via launchd or cron  
✅ **Customizable** — Edit `config.json` to adjust rules, thresholds, and paths  

## Installation

Clone the repo and install dependencies:

```bash
git clone https://github.com/yourusername/mac-file-organizer.git
cd mac-file-organizer
npm install
```

## Quick Start

### Run full organization (organize + find duplicates + archive old files):

```bash
npm run start
```

### Preview changes first (dry-run mode):

```bash
npm run dry-run
```

### Run specific commands:

```bash
npm run organize          # Sort files by type only
npm run find-duplicates   # Scan for duplicates (no archiving)
npm run find-old          # Scan for old files (no archiving)
npm run config            # Display current configuration
```

## Configuration

Edit `config.json` to customize behavior:

```json
{
  "downloadsFolderPath": "~/Downloads",
  "archiveBasePath": "~/Downloads/.archive",
  "duplicateHandling": {
    "enabled": true,
    "archiveFolder": "Duplicates",
    "keepNewer": true
  },
  "oldFileHandling": {
    "enabled": true,
    "archiveFolder": "Old Files",
    "daysThreshold": 90,
    "skipFolders": [".archive", "Images", "Documents", ...]
  },
  "dryRun": false,
  "verbose": true
}
```

### Key Settings

| Setting | Description |
|---------|-------------|
| `downloadsFolderPath` | Target folder to organize (supports `~` for home) |
| `archiveBasePath` | Where to archive files (creates subdirectories inside) |
| `daysThreshold` | Age in days before a file is considered "old" |
| `skipFolders` | Folders to skip when scanning for old files |
| `dryRun` | Set to `true` to preview without moving files |
| `verbose` | Set to `false` to suppress output |

## Scheduling

### Option 1: macOS launchd (Recommended)

See [SCHEDULING.md](SCHEDULING.md) for step-by-step instructions to set up automatic daily runs.

### Option 2: Cron

Add to your crontab (`crontab -e`):

```bash
# Run every Sunday at 2 AM
0 2 * * 0 cd /path/to/mac-file-organizer && npm run start >> ~/file-organizer.log 2>&1
```

### Option 3: Manual

Simply run `npm run start` whenever you want to organize.

## How It Works

1. **Organize by Type** — Scans Downloads folder and moves files into categorized subfolders based on extension
2. **Find Duplicates** — Computes SHA-256 hash for each file; keeps the first instance, archives the rest
3. **Archive Old Files** — Moves files with mtime older than `daysThreshold` to the archive folder

All operations support **dry-run mode** to preview before executing.

## File Type Categories

Files are organized by extension into these folders:

- **Images** — `.jpg`, `.png`, `.gif`, `.webp`, `.svg`, `.bmp`, `.tiff`
- **Documents** — `.pdf`, `.doc`, `.docx`, `.txt`, `.xlsx`, `.xls`, `.pptx`, `.ppt`
- **Videos** — `.mp4`, `.mov`, `.avi`, `.mkv`, `.wmv`, `.flv`, `.webm`
- **Audio** — `.mp3`, `.wav`, `.flac`, `.aac`, `.m4a`, `.wma`, `.ogg`
- **Archives** — `.zip`, `.rar`, `.7z`, `.tar`, `.gz`, `.bz2`
- **Code** — `.js`, `.ts`, `.py`, `.java`, `.cpp`, `.c`, `.go`, `.rb`, `.php`, `.html`, `.css`, `.json`
- **Other** — All other file types

Edit the `organizationRules` in `config.json` to customize categories.

## Troubleshooting

### "Permission denied" errors

Make sure the script has read/write access to your Downloads folder:

```bash
chmod +x src/index.js
```

### Files not being moved

Check the dry-run first:

```bash
npm run dry-run
```

If you see `[DRY-RUN]` messages, the script is working but `dryRun` is set to `true` in `config.json`. Change it to `false` and try again.

## License

MIT

---

**Built with ❤️ for macOS**
