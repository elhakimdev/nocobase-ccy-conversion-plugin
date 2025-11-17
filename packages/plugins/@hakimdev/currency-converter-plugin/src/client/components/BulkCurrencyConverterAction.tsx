import React, { useState } from 'react';
import { useAPIClient, useBlockRequestContext, useCollection } from '@nocobase/client'; 
import { Button, Modal, message } from 'antd';
import { ConvertedCurrencyConfig } from './ConvertedCurrencyConfig'; 
import { FormProvider } from '@formily/react'; 
import { createForm, Form } from '@formily/core'; 

// Tipe data untuk nilai form modal
interface FormValues {
    sourceField: string;
    sourceCurrencyField: string;
    targetCurrency: string;
}

// Inisialisasi Formily Form dengan typing
const form: Form<FormValues> = createForm<FormValues>();

export const BulkCurrencyConverterAction: React.FC = () => {
  const [visible, setVisible] = useState<boolean>(false);
  
  // Ambil blockContext untuk mengakses selectedRowKeys dan setSelectedRowKeys
  const blockContext = useBlockRequestContext();
  const selectedRowKeys = blockContext.resource.selectedRowKeys || [];
  const setSelectedRowKeys = blockContext.resource.setSelectedRowKeys;
  
  const refresh = blockContext.service?.refresh;
  const apiClient = useAPIClient();
  const collection = useCollection();

  const disabled: boolean = selectedRowKeys.length === 0;

  const handleConvert = async (values: FormValues) => {
    const { sourceField, sourceCurrencyField, targetCurrency } = values;

    try {
      // Panggil aksi custom di server: /api/<collectionName>:bulkConvert
      const response = await apiClient.request<{ data: { convertedCount: number } }>({
        url: `${collection.name}:bulkConvert`, 
        method: 'POST',
        data: {
          rowKeys: selectedRowKeys,
          collectionName: collection.name,
          sourceField, 
          sourceCurrencyField,
          targetCurrency,
        }
      });

      message.success(`Berhasil mengkonversi ${response.data['convertedCount']} baris.`);
      
      // Bersihkan seleksi hanya jika setSelectedRowKeys tersedia
      if (setSelectedRowKeys) {
        setSelectedRowKeys([]); 
      }
      
      setVisible(false);
      refresh(); // Muat ulang tabel

    } catch (error) {
      // Menggunakan casting untuk error response
      const errorMessage = (error as any).response?.data?.message || 'Gagal mengkonversi. Periksa log server.';
      message.error(errorMessage);
    }
  };

  return (
    <>
      <Button 
        type="primary" 
        onClick={() => { form.reset(); setVisible(true); }}
        disabled={disabled}
        className="ant-btn-primary ant-btn-sm"
      >
        Konversi Mata Uang ({selectedRowKeys.length})
      </Button>
      
      <Modal
        title="Konfigurasi Konversi Massal (Override Kolom)"
        open={visible}
        onCancel={() => setVisible(false)}
        onOk={() => form.submit(handleConvert)}
        className="w-full max-w-lg"
      >
        <FormProvider form={form}>
            <ConvertedCurrencyConfig />
        </FormProvider>
      </Modal>
    </>
  );
};