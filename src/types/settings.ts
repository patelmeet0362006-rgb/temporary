export interface StoreSettings {
  storeName: string;
  ownerName: string;
  phone: string;
  email: string;
  gstNumber: string;
  address: string;
  currency: 'INR';
  invoicePrefix: string;
  defaultTaxRatePercent: number;
  invoiceFooterNote: string;
  allowGuestBilling: boolean;
  barcodeCameraFacing: 'environment' | 'user';
  autoIncrementDuplicateScan: boolean;
  scannerBeepEnabled: boolean;
}

export const DEFAULT_LOCAL_SETTINGS: StoreSettings = {
  storeName: '',
  ownerName: '',
  phone: '',
  email: '',
  gstNumber: '',
  address: '',
  currency: 'INR',
  invoicePrefix: 'INV-',
  defaultTaxRatePercent: 0,
  invoiceFooterNote: '',
  allowGuestBilling: true,
  barcodeCameraFacing: 'environment',
  autoIncrementDuplicateScan: true,
  scannerBeepEnabled: true,
};
