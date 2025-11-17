// src/server/CurrencyConverterResource.ts
import { Resource, ResourceManager, ResourcerContext } from '@nocobase/resourcer';
import { Database, Model } from '@nocobase/database';
import { Application } from '@nocobase/server';
import axios from 'axios';

// Interface untuk data yang diterima dari frontend
interface BulkConvertParams {
    rowKeys: string[];
    collectionName: string;
    sourceField: string; // Field yang akan di-override
    sourceCurrencyField: string;
    targetCurrency: string;
}

interface ExtendedResourceManager extends ResourceManager {
    app: Application & { db: Database }; 
}

// API Rate Open Source
const API_RATE_BASE_URL = 'https://cdn.jsdelivr.net/gh/fawazahmed0/currency-api@1/latest/currencies';

export class CurrencyConverterResource extends Resource {

  // @ts-expect-error
  readonly resourcer: ExtendedResourceManager;

  // Overrides the context type to include the application structure
  constructor(options: any, resourcer: ResourceManager) {
      super(options, resourcer);
  }

  async bulkConvert(ctx: ResourcerContext) {
    // Cast params to the defined interface
    const params = ctx.action.params as BulkConvertParams;
    const { rowKeys, collectionName, sourceField, sourceCurrencyField, targetCurrency } = params;
    
    // Validasi dasar
    if (!rowKeys || rowKeys.length === 0 || !collectionName || !sourceField || !targetCurrency) {
        ctx.throw(400, 'Parameter konversi tidak lengkap atau tidak ada baris yang dipilih.');
    }
    
    const database: Database = this.resourcer.app.db;
    const Model = database.getModel(collectionName) as typeof Model;
    if (!Model) {
        ctx.throw(404, `Koleksi ${collectionName} tidak ditemukan.`);
    }

    // Ambil data baris yang dipilih
    const records = await Model.findAll({
      where: {
        id: rowKeys,
      },
    });

    let convertedCount = 0;
    
    for (const record of records) {
      // Pastikan tipe data sesuai saat mengambil dari instance model
      const sourceAmount: number | null = record.get(sourceField) as (number | null);
      const sourceCurrency: string = (record.get(sourceCurrencyField) as string)?.toLowerCase();
      const target: string = targetCurrency.toLowerCase(); 

      if (sourceAmount == null || !sourceCurrency || sourceCurrency === target) {
        continue;
      }
      
      try {
        const API_URL = `${API_RATE_BASE_URL}/${sourceCurrency}/${target}.json`;
        
        const response = await axios.get<{ [key: string]: number }>(API_URL);
        
        const rate = response.data[target]; 

        if (rate && typeof rate === 'number') {
          const convertedValue: number = parseFloat((sourceAmount * rate).toFixed(2));
          
          // Update nilai di kolom sumber
          await record.update({ 
            [sourceField]: convertedValue 
          });
          
          convertedCount++;
        }
      } catch (error) {
        console.error(`Gagal konversi ID ${record.id}:`, error instanceof Error ? error.message : 'Unknown error');
      }
    }

    ctx.body = { convertedCount };
  }
}