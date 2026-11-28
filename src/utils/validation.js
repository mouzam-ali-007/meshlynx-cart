export const INDIAN_STATES = [
  'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh',
  'Chhattisgarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana',
  'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep',
  'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry',
  'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand',
  'West Bengal',
];

/** Returns a map of field -> error message. Empty object means valid. */
export function validateAddress(values) {
  const v = values ?? {};
  const errors = {};
  const name = (v.name ?? '').trim();
  const address = (v.address ?? '').trim();

  if (name.length < 2) errors.name = 'Please enter your full name';
  if (!/^[6-9]\d{9}$/.test(v.phone ?? '')) errors.phone = 'Please enter a valid 10-digit mobile number';
  if (!/^[1-9]\d{5}$/.test(v.pincode ?? '')) errors.pincode = 'Please enter a valid 6-digit pincode';
  if (address.length < 10) errors.address = 'Please enter your full address (at least 10 characters)';
  if (!(v.city ?? '').trim()) errors.city = 'Please enter your city';
  if (!INDIAN_STATES.includes(v.state)) errors.state = 'Please select your state';
  return errors;
}
