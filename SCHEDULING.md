# Scheduling File Organization on macOS

This guide walks you through setting up automatic file organization runs using macOS's built-in `launchd` scheduler.

## Why launchd?

- Native macOS scheduling (no third-party apps needed)
- Runs reliably in the background
- Logs automatically
- Easy to enable/disable

## Setup (5 minutes)

### Step 1: Create the plist file

Create a file at `~/.config/mac-file-organizer/com.organizer.macos.plist`:

```bash
mkdir -p ~/.config/mac-file-organizer
```

Create `~/.config/mac-file-organizer/com.organizer.macos.plist` with this content:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>Label</key>
    <string>com.organizer.macos</string>
    
    <key>ProgramArguments</key>
    <array>
        <string>/usr/local/bin/node</string>
        <string>/path/to/mac-file-organizer/src/index.js</string>
        <string>organize</string>
    </array>
    
    <key>StartCalendarInterval</key>
    <dict>
        <key>Hour</key>
        <integer>2</integer>
        <key>Minute</key>
        <integer>0</integer>
        <key>Weekday</key>
        <integer>0</integer>
    </dict>
    
    <key>StandardOutPath</key>
    <string>/var/log/file-organizer.log</string>
    
    <key>StandardErrorPath</key>
    <string>/var/log/file-organizer-error.log</string>
    
    <key>KeepAlive</key>
    <false/>
</dict>
</plist>
```

**Important:** Replace `/path/to/mac-file-organizer` with the actual path to your project.

### Step 2: Find your Node.js path

```bash
which node
```

Copy the path and update it in the plist file.

### Step 3: Register the schedule

Copy the plist to the launchd directory:

```bash
cp ~/.config/mac-file-organizer/com.organizer.macos.plist ~/Library/LaunchAgents/
```

Load it into launchd:

```bash
launchctl load ~/Library/LaunchAgents/com.organizer.macos.plist
```

## Customize the Schedule

Edit the plist file and modify `StartCalendarInterval`:

**Every day at 3 AM:**
```xml
<key>StartCalendarInterval</key>
<dict>
    <key>Hour</key>
    <integer>3</integer>
    <key>Minute</key>
    <integer>0</integer>
</dict>
```

**Every Monday, Wednesday, Friday at 10 PM:**
```xml
<key>StartCalendarInterval</key>
<array>
    <dict>
        <key>Hour</key>
        <integer>22</integer>
        <key>Minute</key>
        <integer>0</integer>
        <key>Weekday</key>
        <integer>1</integer>
    </dict>
    <dict>
        <key>Hour</key>
        <integer>22</integer>
        <key>Minute</key>
        <integer>0</integer>
        <key>Weekday</key>
        <integer>3</integer>
    </dict>
    <dict>
        <key>Hour</key>
        <integer>22</integer>
        <key>Minute</key>
        <integer>0</integer>
        <key>Weekday</key>
        <integer>5</integer>
    </dict>
</array>
```

### Weekday reference:
- `0` = Sunday
- `1` = Monday
- `2` = Tuesday
- `3` = Wednesday
- `4` = Thursday
- `5` = Friday
- `6` = Saturday

### After editing the plist:

```bash
launchctl unload ~/Library/LaunchAgents/com.organizer.macos.plist
launchctl load ~/Library/LaunchAgents/com.organizer.macos.plist
```

## Monitor & Troubleshoot

### Check if it's running

```bash
launchctl list | grep organizer
```

### View logs

```bash
cat /var/log/file-organizer.log
cat /var/log/file-organizer-error.log
```

### Unload (disable) the schedule

```bash
launchctl unload ~/Library/LaunchAgents/com.organizer.macos.plist
```

### Re-enable the schedule

```bash
launchctl load ~/Library/LaunchAgents/com.organizer.macos.plist
```

---

**Questions?** Check the main [README.md](README.md) or create an issue on GitHub.
