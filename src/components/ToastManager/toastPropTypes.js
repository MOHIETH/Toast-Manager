import PropTypes from 'prop-types';
import { VALID_TOAST_TYPES } from './toastUtils.js';

/**
 * Shared PropTypes shape describing a single toast notification item.
 */
export const ToastItemPropType = PropTypes.shape({
  id: PropTypes.string.isRequired,
  type: PropTypes.oneOf(VALID_TOAST_TYPES).isRequired,
  message: PropTypes.string.isRequired,
  title: PropTypes.string,
  duration: PropTypes.number,
  dismissible: PropTypes.bool,
  createdAt: PropTypes.number,
});
