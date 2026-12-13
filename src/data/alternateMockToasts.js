import { TOAST_TYPES } from '../components/ToastManager/toastUtils.js';

/**
 * Alternate mock notification dataset simulating an E-Commerce & DevOps
 * Order Fulfillment pipeline. Used to verify independent reuse of ToastManager
 * without modifying any internal component logic.
 */
export const ALTERNATE_MOCK_TOASTS = [
  {
    id: 'order-101',
    type: TOAST_TYPES.SUCCESS,
    title: 'Order #4821 Confirmed',
    message: 'Payment authorized and warehouse picking ticket created.',
    duration: 0,
  },
  {
    id: 'deploy-202',
    type: TOAST_TYPES.INFO,
    title: 'Release v2.14.0 Live',
    message: 'Checkout microservice rollout reached 100% of edge nodes.',
    duration: 0,
  },
  {
    id: 'inventory-303',
    type: TOAST_TYPES.WARNING,
    title: 'Low Inventory Alert',
    message: 'SKU-9042 has fewer than 5 units left in East Coast fulfillment.',
    duration: 0,
  },
  {
    id: 'webhook-404',
    type: TOAST_TYPES.ERROR,
    title: 'Carrier Webhook Timeout',
    message: 'UPS tracking callback timed out after 3000ms. Retry scheduled.',
    duration: 0,
  },
];

/**
 * Quick trigger events for the alternate domain demo.
 */
export const ALTERNATE_EVENT_TRIGGERS = [
  {
    type: TOAST_TYPES.SUCCESS,
    title: 'Invoice Dispatched',
    message: 'PDF receipt emailed to customer@example.com.',
    duration: 5000,
  },
  {
    type: TOAST_TYPES.INFO,
    title: 'Courier Assigned',
    message: 'Shipment #SHP-7731 assigned to regional express route.',
    duration: 5000,
  },
  {
    type: TOAST_TYPES.WARNING,
    title: 'Address Verification Needed',
    message: 'Postal code mismatch detected on order #4829.',
    duration: 6000,
  },
  {
    type: TOAST_TYPES.ERROR,
    title: 'Payment Gateway Declined',
    message: 'Card issuer returned code 51 (insufficient funds).',
    duration: 6000,
  },
];
