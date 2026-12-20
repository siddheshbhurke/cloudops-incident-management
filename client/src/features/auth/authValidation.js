export function validateLogin(values) {
  const errors = {}
  if (!values.email.trim()) errors.email = 'Email is required'
  else if (!/^\S+@\S+\.\S+$/.test(values.email)) errors.email = 'Enter a valid email address'
  if (!values.password) errors.password = 'Password is required'
  return errors
}

export function validateRegistration(values) {
  const errors = validateLogin(values)
  if (!values.name.trim()) errors.name = 'Name is required'
  else if (values.name.trim().length < 2 || values.name.trim().length > 60) errors.name = 'Name must be between 2 and 60 characters'
  if (values.password && values.password.length < 8) errors.password = 'Password must be at least 8 characters'
  if (!values.confirmPassword) errors.confirmPassword = 'Please confirm your password'
  else if (values.password !== values.confirmPassword) errors.confirmPassword = 'Passwords do not match'
  return errors
}
