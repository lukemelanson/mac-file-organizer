export class ConfigManager {
  static displayConfig(config) {
    console.log('\n📋 Current Configuration:\n');
    console.log('Paths:');
    console.log(`  Downloads Folder: ${config.downloadsFolderPath}`);
    console.log(`  Archive Base Path: ${config.archiveBasePath}`);

    console.log('\nOrganization Rules:');
    for (const [key, rule] of Object.entries(config.organizationRules)) {
      if (rule.extensions.length > 0) {
        console.log(
          `  ${rule.folder}: ${rule.extensions.join(', ')}`
        );
      }
    }

    console.log('\nDuplicate Handling:');
    console.log(`  Enabled: ${config.duplicateHandling.enabled}`);
    console.log(`  Archive Folder: ${config.duplicateHandling.archiveFolder}`);
    console.log(`  Keep Newer: ${config.duplicateHandling.keepNewer}`);

    console.log('\nOld File Handling:');
    console.log(`  Enabled: ${config.oldFileHandling.enabled}`);
    console.log(`  Archive Folder: ${config.oldFileHandling.archiveFolder}`);
    console.log(`  Days Threshold: ${config.oldFileHandling.daysThreshold}`);

    console.log('\n💡 To customize, edit config.json\n');
  }
}
