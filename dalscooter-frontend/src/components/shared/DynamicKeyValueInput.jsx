// src/components/shared/DynamicKeyValueInput.jsx
import React from 'react';
import PropTypes from 'prop-types';

const DynamicKeyValueInput = ({ label, value, onChange, placeholderKey, placeholderValue }) => {
  // Defensive check: Ensure 'value' is always an array.
  // If 'value' is not an array (e.g., undefined or null), default to an empty array
  // or an array with one empty pair if you always want at least one input field.
  const itemsToRender = Array.isArray(value) ? value : [{ key: '', value: '' }];

  const handleKeyChange = (index, newKey) => {
    const updatedPairs = [...itemsToRender]; // Use itemsToRender for consistency
    updatedPairs[index].key = newKey;
    onChange(updatedPairs);
  };

  const handleValueChange = (index, newValue) => {
    const updatedPairs = [...itemsToRender]; // Use itemsToRender for consistency
    updatedPairs[index].value = newValue;
    onChange(updatedPairs);
  };

  const handleAddField = () => {
    onChange([...itemsToRender, { key: '', value: '' }]); // Use itemsToRender for consistency
  };

  const handleRemoveField = (index) => {
    const updatedPairs = itemsToRender.filter((_, i) => i !== index); // Use itemsToRender for consistency
    onChange(updatedPairs);
  };

  return (
    <div className="space-y-4">
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      {itemsToRender.map((pair, index) => ( // MODIFIED: Use itemsToRender here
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