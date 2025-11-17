import React, { useState, useEffect } from 'react';
import { Field } from '@formily/react'; 
import { useCollection, useAPIClient } from '@nocobase/client'; // Hapus useFields
import { Select, Spin, message } from 'antd';
import { FieldOptions } from '@nocobase/client'; 

// Tipe data untuk opsi mata uang
interface CurrencyOption {
    value: string;
    label: string; // Menambahkan label untuk opsi Select
}

// API Daftar Mata Uang Open Source dari GitHub/jsDelivr
const API_LIST_URL = 'https://cdn.jsdelivr.net/gh/fawazahmed0/currency-api@1/latest/currencies.json';

export const ConvertedCurrencyConfig: React.FC = () => {
  const apiClient = useAPIClient();
  const collection = useCollection();
  // Mengakses fields langsung dari collection.fields
  const allFields = collection.fields as FieldOptions[]; 
  
  const [currencyOptions, setCurrencyOptions] = useState<CurrencyOption[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Ambil daftar mata uang saat modal dimuat
  useEffect(() => {
    const fetchCurrencies = async () => {
      try {
        const response = await apiClient.request<{ data: Record<string, string> }>({
            url: API_LIST_URL,
            method: 'GET',
            baseURL: '' // Nonaktifkan baseURL NocoBase untuk API eksternal
        });
        
        const data = response.data;
        const options: CurrencyOption[] = Object.entries(data).map(([code, name]) => ({
          value: code.toUpperCase(),
          label: `${code.toUpperCase()} - ${name}`,
        }));
        
        setCurrencyOptions(options);
        setLoading(false);
      } catch (e) {
        message.error("Gagal memuat daftar mata uang dari API GitHub.");
        setLoading(false);
      }
    };
    fetchCurrencies();
  }, [apiClient]);

  // Filter fields koleksi
  const sourceNumberFields: FieldOptions[] = allFields.filter((f) => f.type === 'number' || f.type === 'float');
  const currencyCodeFields: FieldOptions[] = allFields.filter((f) => f.type === 'string');
  
  if (loading) {
    return (
      <div className="flex justify-center items-center h-48">
        <Spin tip="Memuat daftar mata uang..." />
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      <Field
        name="sourceField"
        title="Field Nilai Uang yang Akan Ditimpa"
        component={['Select', { placeholder: 'Pilih kolom nilai' }]}
        required
      >
        {sourceNumberFields.map((f) => (
          <Select.Option key={f.name} value={f.name}>
            {f.uiSchema?.title || f.name}
          </Select.Option>
        ))}
      </Field>

      <Field
        name="sourceCurrencyField"
        title="Field Kode Mata Uang Sumber"
        component={['Select', { placeholder: 'Pilih kolom kode mata uang asal' }]}
        required
      >
        {currencyCodeFields.map((f) => (
          <Select.Option key={f.name} value={f.name}>
            {f.uiSchema?.title || f.name}
          </Select.Option>
        ))}
      </Field>
      
      <Field
        name="targetCurrency"
        title="Mata Uang Target"
        component={['Select', { 
            placeholder: 'Pilih mata uang tujuan',
            showSearch: true,
            filterOption: (input: string, option: any) =>
              option.label.toLowerCase().includes(input.toLowerCase()),
        }]}
        required
      >
        {currencyOptions.map(option => (
          <Select.Option key={option.value} value={option.value} label={option.label}>
            {option.label}
          </Select.Option>
        ))}
      </Field>
    </div>
  );
};