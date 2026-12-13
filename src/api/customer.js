import { apiFetch } from '../utils/api';

// Customer API functions
export const customerAPI = {
  // Get all customers for authenticated user
  getCustomers: (token) =>
    apiFetch('/customers', { method: 'GET', token }),

  // Get customer by ID
  getCustomerById: (customerId, token) =>
    apiFetch(`/customers/${customerId}`, { method: 'GET', token }),

  // Create new customer
  createCustomer: (token, customerData, images) =>
    apiFetch('/customers', {
      method: 'POST',
      token,
      body: JSON.stringify({
        ...customerData,
        images: images || []
      })
    }),

  // Update customer
  updateCustomer: (customerId, customerData, token, images) =>
    apiFetch(`/customers/${customerId}`, {
      method: 'PUT',
      token,
      body: JSON.stringify({
        ...customerData,
        images: images || []
      })
    }),

  // Delete customer
  deleteCustomer: (customerId, token) =>
    apiFetch(`/customers/${customerId}`, { method: 'DELETE', token })
};
