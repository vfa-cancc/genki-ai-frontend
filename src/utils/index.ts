export const genUniqKey = () => {
  return (
    Math.random().toString(16).substr(2, 4) +
    Math.random().toString(16).substr(2, 5)
  );
};
export const parseParam = (paramFormat) => {
  // paramFormat like param1:parambackend1,param1:parambackend1
  const params = paramFormat.split(',');
  let paramString = '';
  for (const param of params) {
    paramString += param.split(':')[0] + ',';
  }

  return paramString.slice(0, -1);
};

export const loadJs = (url) => {
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = url;
    script.type = 'text/javascript';
    document.body.appendChild(script);
    script.onload = () => {
      resolve(1);
    };
  });
};

export const loadCss = (url) => {
  return new Promise((resolve) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = url;
    document.head.appendChild(link);
    link.onload = () => {
      resolve(1);
    };
  });
};

// Export common constants
export { EMAIL_PATTERN } from './constants';

// Export file validation utilities
export * from './fileValidation';

// Export date conversion utilities
export * from './convertDate';
