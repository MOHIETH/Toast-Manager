import { TOAST_TYPES } from '../components/ToastManager/toastUtils.js';

/**
 * Primary mock notification messages used by the Dashboard testing controls.
 * Simulates a SaaS workspace application.
 */
export const DEFAULT_TYPE_TEMPLATES = Object.freeze({
  [TOAST_TYPES.SUCCESS]: {
    title: 'Changes Saved',
    message: 'Data saved successfully!',
  },
  [TOAST_TYPES.ERROR]: {
    title: 'Action Failed',
    message: 'Something went wrong!',
  },
  [TOAST_TYPES.WARNING]: {
    title: 'Validation Notice',
    message: 'Please check your input.',
  },
  [TOAST_TYPES.INFO]: {
    title: 'Workspace Update',
    message: 'New notification received.',
  },
});

/**
 * Preset batch of primary mock toasts (7 items to demonstrate active stack + pending queue).
 */
export const MOCK_TOAST_PRESET = [
  {
    id: 'workspace-1',
    type: TOAST_TYPES.SUCCESS,
    title: 'Profile Updated',
    message: 'Data saved successfully! Your account preferences are now active.',
    duration: 5000,
  },
  {
    id: 'workspace-2',
    type: TOAST_TYPES.INFO,
    title: 'Team Invitation',
    message: 'New notification received from Product Engineering workspace.',
    duration: 6000,
  },
  {
    id: 'workspace-3',
    type: TOAST_TYPES.WARNING,
    title: 'Incomplete Form Field',
    message: 'Please check your input before publishing billing changes.',
    duration: 7000,
  },
  {
    id: 'workspace-4',
    type: TOAST_TYPES.ERROR,
    title: 'Sync Interrupted',
    message: 'Something went wrong! Unable to reach the export worker.',
    duration: 0,
  },
  {
    id: 'workspace-5',
    type: TOAST_TYPES.SUCCESS,
    title: 'Report Exported',
    message: 'Quarterly analytics CSV has been generated and downloaded.',
    duration: 8000,
  },
  {
    id: 'workspace-6',
    type: TOAST_TYPES.INFO,
    title: 'Scheduled Maintenance',
    message: 'Read-only maintenance window begins Sunday at 02:00 UTC.',
    duration: 9000,
  },
  {
    id: 'workspace-7',
    type: TOAST_TYPES.WARNING,
    title: 'API Key Expiring',
    message: 'Your sandbox integration token expires in 3 days.',
    duration: 10000,
  },
];

/**
 * Duration presets exposed in the Dashboard configuration panel.
 */
export const DURATION_PRESETS = [
  { label: '2s (Fast)', value: 2000 },
  { label: '4s (Default)', value: 4000 },
  { label: '6s (Standard)', value: 6000 },
  { label: '10s (Long)', value: 10000 },
  { label: 'Persistent (Manual)', value: 0 },
];
