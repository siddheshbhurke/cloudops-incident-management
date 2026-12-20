const variants = {
  primary: 'bg-blue-600 text-white shadow-sm shadow-blue-900/10 hover:bg-blue-700 focus-visible:ring-blue-500',
  secondary: 'border border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-slate-50 focus-visible:ring-blue-500',
  danger: 'bg-rose-600 text-white shadow-sm shadow-rose-900/10 hover:bg-rose-700 focus-visible:ring-rose-500',
  ghost: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:ring-blue-500',
}

function Button({ children, variant = 'primary', size = 'md', label, className = '', ...props }) {
  const sizes = { sm: 'h-9 px-3 text-xs', md: 'h-10 px-4 text-sm', icon: 'h-10 w-10' }

  return (
    <button
      type="button"
      aria-label={label}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export default Button
