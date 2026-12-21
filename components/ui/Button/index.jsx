import styles from '@/components/ui/Button/style.module.css'
/**
 * Button component
 *
 * @param {Object} props - The properties object.
 * @param {string} props.type - The type of the button.
 * @param {function} props.onClick - The click handler function.
 * @param {boolean} props.fullWidth - If true, the button will take full space available.
 * @param {boolean} props.fitContent - If true, the button will fit its content.
 * @param {boolean} props.fixedHeight - If true, the button will have a fixed height.
 * @param {string} props.className - Additional class names for the button.
 * @param {React.ReactNode} props.children - The content of the button.
 * @param {'outlined' | 'icon' | 'ghost'} props.variant - The variant of the button.
 * @param {boolean} props.backgroundAnimate - If true, the background will animate.
 * @returns {JSX.Element} The rendered button component.
 */
const Button = ({
  type,
  onClick,
  fullWidth,
  fitContent,
  fixedHeight,
  className,
  children,
  variant,
  backgroundAnimate,
  ...props
}) => {
  return (
    <button
      className={`${styles['btn']} ${className}`}
      type={type}
      onClick={onClick}
      data-variant={variant}
      data-full={fullWidth}
      data-fit={fitContent}
      data-fixed-height={fixedHeight}
      data-bg-animate={backgroundAnimate}
      {...props}
    >
      {children}
    </button>
  )
}

export default Button
