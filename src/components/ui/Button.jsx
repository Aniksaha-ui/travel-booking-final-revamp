import { forwardRef } from 'react'
import { Link } from 'react-router-dom'
import { buttonClassName } from './buttonStyles'
import { Loader } from './Loader'

/**
 * Button with variants. Renders a router <Link> when `to` is provided.
 * `loading` swaps the icon for a spinner and disables the button.
 */
export const Button = forwardRef(function Button(
  {
    variant = 'primary',
    size = 'md',
    icon: Icon,
    loading = false,
    to,
    className,
    children,
    type = 'button',
    disabled,
    ...props
  },
  ref,
) {
  const content = (
    <>
      {loading ? (
        <Loader size="xs" className="[&_.spinner-path]:stroke-current" />
      ) : Icon ? (
        <Icon className="h-4 w-4" />
      ) : null}
      {children}
    </>
  )
  const classes = buttonClassName({ variant, size, className })

  if (to) {
    return (
      <Link ref={ref} to={to} className={classes} {...props}>
        {content}
      </Link>
    )
  }

  return (
    <button ref={ref} type={type} className={classes} disabled={disabled || loading} {...props}>
      {content}
    </button>
  )
})
