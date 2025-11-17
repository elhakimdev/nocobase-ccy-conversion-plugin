import { Plugin } from '@nocobase/server';
import { CurrencyConverterResource } from './CurrencyConverterResource';
import { CollectionOptions } from '@nocobase/database';

interface CollectionActionOptions extends CollectionOptions {
    actions?: Record<string, any>;
}

export class CurrencyConverterPluginServer extends Plugin {
  async afterAdd() {}

  async beforeLoad() {}

  async load() {
    this.app.resourceManager.define({
      name: 'custom-currency-converter',
      actions: {
        async bulkConvert(ctx){
          const converter = new CurrencyConverterResource({}, ctx.resourcer); // Harus instansiasi
          return converter.bulkConvert(ctx);
        }
      }
    })
  }

  async install() {}

  async afterEnable() {}

  async afterDisable() {}

  async remove() {}
}

export default CurrencyConverterPluginServer;
