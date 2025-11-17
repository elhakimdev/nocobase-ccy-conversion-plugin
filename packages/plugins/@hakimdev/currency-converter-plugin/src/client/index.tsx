import { Plugin } from '@nocobase/client';
import { BulkCurrencyConverterAction } from './components/BulkCurrencyConverterAction';
import { ConvertedCurrencyConfig } from './components/ConvertedCurrencyConfig';
import { SyncOutlined } from '@ant-design/icons';

const BULK_CONVERTER_ACTION_CONFIG = {
  key: 'currency-converter-plugin.bulk-converter-action', // <--- HARUS ADA KEY UNIK
  title: 'Konversi Mata Uang Massal',
  icon: SyncOutlined,
  wrap: true, // Wrap memastikan ia muncul sebagai dropdown item jika di Action Column
  schema: {
    'x-component': 'Action',
    'x-action': 'bulk-currency-converter-modal', 
    'x-designer': 'Action.Designer', // Tambahkan designer agar bisa diedit di UI
    'x-action-settings': {
      use: '{{ useBulkAction() }}', 
      type: 'modal', 
      viewComponent: 'BulkCurrencyConverterAction', 
      title: 'Konversi Mata Uang Massal',
      width: 600,
      // Tambahkan komponen tombol trigger di properties
      properties: {
        'x-action-button': {
          'x-component': 'BulkActionButton', // Gunakan komponen bawaan NocoBase untuk Bulk Action
        }
      }
    },
    // Jika Anda ingin tombol tampilannya kustom:
    'x-component-props': {
      type: 'primary',
      title: 'Konversi Massal',
    },
  },
};

export class CurrencyConverterPluginClient extends Plugin {
  async afterAdd() {
    // 1. Daftarkan Komponen UI
    this.app.addComponents({ 
        BulkCurrencyConverterAction,
        ConvertedCurrencyConfig,
    });
  
    // @ts-expect-error
    this.app.schemaInitializerManager.add('action-column', {
      ...BULK_CONVERTER_ACTION_CONFIG
    });

    // @ts-expect-error
    this.app.schemaInitializerManager.add('block-action', {
      ...BULK_CONVERTER_ACTION_CONFIG
    });
  }
  
  // Method load() sekarang bisa dikosongkan atau dihapus jika tidak ada logika lain
  async load() {}

  async beforeLoad() {}
}

export default CurrencyConverterPluginClient;