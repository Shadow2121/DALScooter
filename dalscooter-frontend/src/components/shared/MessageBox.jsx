import PropTypes from 'prop-types';

function MessageBox({ message, type }) {
  if (!message) return null;
  return (
    <p className={`message-box ${type === 'error' ? 'error-message' : 'success-message'}`}>
      {message}
    </p>
  );
}

MessageBox.propTypes = {
  message: PropTypes.string,
  type: PropTypes.oneOf(['error', 'success']).isRequired
};

export default MessageBox;