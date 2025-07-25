import React from 'react';
import PropTypes from 'prop-types';

const DynamicKeyValueInput = ({ label, value, onChange, placeholderKey, placeholderValue }) => {
  // 'value' prop is expected to be an array of { key: string, value: string } objects
  // 'onChange' prop will be called with the updated array

  const handleKeyChange = (index, newKey) => {
    const updatedPairs = [...value];
    updatedPairs[index].key = newKey;
    onChange(updatedPairs);
  };

  const handleValueChange = (index, newValue) => {
    const updatedPairs = [...value];
    updatedPairs[index].value = newValue;
    onChange(updatedPairs);
  };

  const handleAddField = () => {
    onChange([...value, { key: '', value: '' }]);
  };

  const handleRemoveField = (index) => {
    const updatedPairs = value.filter((_, i) => i !== index);
    onChange(updatedPairs);
  };

  return (
    <div className="space-y-4">
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      {value.map((pair, index) => (
        <div key={index} className="flex items-center space-x-2">
          <input
            type="text"
            className="block w-1/2 border border-gray-300 rounded-md shadow-sm p-2 text-sm focus:ring-blue-500 focus:border-blue-500"
            placeholder={placeholderKey || "Key (e.g., maxSpeed)"}
            value={pair.key}
            onChange={(e) => handleKeyChange(index, e.target.value)}
          />
          <input
            type="text"
            className="block w-1/2 border border-gray-300 rounded-md shadow-sm p-2 text-sm focus:ring-blue-500 focus:border-blue-500"
            placeholder={placeholderValue || "Value (e.g., 25 km/h)"}
            value={pair.value}
            onChange={(e) => handleValueChange(index, e.target.value)}
          />
          <button
            type="button"
            onClick={() => handleRemoveField(index)}
            className="p-2 bg-red-500 hover:bg-red-600 text-white rounded-md text-sm shadow-sm transition-colors"
            aria-label="Remove field"
          >
            &times;
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={handleAddField}
        className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-4 rounded-md shadow-sm transition-colors"
      >
        Add Field
      </button>
    </div>
  );
};

DynamicKeyValueInput.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string.isRequired,
      value: PropTypes.string.isRequired,
    })
  ).isRequired,
  onChange: PropTypes.func.isRequired,
  placeholderKey: PropTypes.string,
  placeholderValue: PropTypes.string,
};

export default DynamicKeyValueInput;