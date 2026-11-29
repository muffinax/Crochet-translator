import React from "react";
import "./FormField.css";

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
      <p htmlFor={id}>{label}</p>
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