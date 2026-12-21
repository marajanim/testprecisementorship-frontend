import styles from '@/components/ui/Input/Input.module.css'
import { forwardRef } from 'react'
/**
 * A reusable input component that supports various input types and allows for customization of attributes and styles.
 *
 * @param {Object} props - The properties object.
 * @param {string} props.id - The unique identifier for the input element.
 * @param {string} props.name - The name of the input element, used for form submission.
 * @param {boolean} [props.checked] - Whether the input is checked (for checkbox or radio inputs).
 * @param {string} [props.type='text'] - The type of the input element (e.g., text, number, password, etc.).
 * @param {string|number} props.value - The value of the input element.
 * @param {Function} props.onChange - Callback function to handle changes to the input's value.
 * @param {Function} props.onBlur - Callback function to handle when the input loses focus.
 * @param {boolean} [props.disabled] - Whether the input should fit its content.
 * @param {boolean} [props.fitContent] - Whether the input should fit its content.
 * @param {boolean} [props.minContent] - Whether the input should have minimum content.
 * @param {boolean} [props.full] - Whether the input should take full width.
 * @param {string} [props.placeholder] - The placeholder text for the input element.
 * @param {string} [props.className] - Additional CSS class names to apply to the input element.
 * @param {Object} [props.ref] - A reference to the input element.
 * @param {...Object} [props] - Any other additional props passed to the input element.
 *
 * @returns {JSX.Element} The rendered input element.
 */
const Input = (
  {
    id,
    name,
    checked,
    type,
    value,
    onChange,
    onBlur,
    disabled,
    placeholder,
    className,
    fitContent,
    minContent,
    full,
    ...props
  },
  ref
) => {
  return (
    <input
      ref={ref}
      className={`${styles['in']} ${className}`}
      id={id}
      name={name}
      checked={checked}
      type={type || 'text'}
      inputMode={type == 'number' ? 'numeric' : 'text'}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      disabled={disabled}
      placeholder={placeholder}
      data-full={full}
      data-fit={fitContent}
      data-min={minContent}
      {...props}
    />
  )
}

export default forwardRef(Input)
