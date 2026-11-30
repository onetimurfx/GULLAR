export const isNameOk = (name: string): boolean => name.trim().length >= 2;

export const isPhoneOk = (phone: string): boolean => phone.replace(/\D/g, '').length >= 9;

export const isAddressOk = (address: string): boolean => address.trim().length >= 5;
