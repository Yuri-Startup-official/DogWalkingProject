import { useEffect } from 'react';
import { Icon } from './Icon';

export function Toast({ message, type = 'success', onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`toast ${type}`}>
      <span style={{ background: type === 'error' ? '#c62828' : '#5d9468' }}>
        <Icon name={type === 'error' ? 'close' : 'check'} size={14} />
      </span>
      {message}
    </div>
  );
}