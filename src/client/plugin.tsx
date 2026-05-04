import { Plugin } from '@nocobase/client';
import { TableCopySelectionTable } from './components';
import { tableCopySelectionSettings } from './settings';
import { registerTableCopySelectionFlow } from './flow';

export class PluginTableCopySelectionClient extends Plugin {
  async load() {
    this.app.addComponents({ TableCopySelectionTable });
    registerTableCopySelectionFlow();

    tableCopySelectionSettings.forEach((item) => {
      this.app.schemaSettingsManager.addItem('blockSettings:table', item.name, item);
    });
  }
}

export default PluginTableCopySelectionClient;

