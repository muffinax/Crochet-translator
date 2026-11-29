import React from "react";

export default function FormField({
    id,
    label,
    type = "text",
    value,
    onChange,
    placeholder = "",
    required = false,
    disabled = false,
}) {
  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
      />
    </div>
  );
}