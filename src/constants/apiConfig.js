const defaultHost =
  typeof window !== 'undefined' && window.location?.hostname
    ? window.location.hostname
    : 'localhost';

const defaultProtocol =
  typeof window !== 'undefined' && window.location?.protocol === 'https:'
    ? 'https:'
    : 'http:';

export const API_BASE_URL = (
  process.env.REACT_APP_API_URL || `${defaultProtocol}//${defaultHost}:5000`
).replace(/\/+$/, '');

export const NLP_BASE_URL = (
  process.env.REACT_APP_NLP_URL || `${defaultProtocol}//${defaultHost}:5001`
).replace(/\/+$/, '');
