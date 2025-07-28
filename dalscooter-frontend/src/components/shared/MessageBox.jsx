import React from 'react';
import PropTypes from 'prop-types';

const MessageBox = ({ message, type }) => {
  if (!message) return null;

  const baseClasses = "p-3 mb-4 rounded-md text-sm font-medium";
  const typeClasses = {
    error: "bg-red-100 text-red-700 border border-red-400",
    success: "bg-green-100 text-green-700 border border-green-400",
    info: "bg-blue-100 text-blue-700 border border-blue-400",
    warning: "bg-yellow-100 text-yellow-700 border border-yellow-400",
  };

  return (
    <div className={`${baseClasses} ${typeClasses[type || 'info']}`} role="alert">
      {message}
    </div>
  );
};

MessageBox.propTypes = {
  message: PropTypes.string,
  type: PropTypes.oneOf(['error', 'success', 'info', 'warning']),
};

export default MessageBox;