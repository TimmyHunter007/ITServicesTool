import React from 'react'
import { CircularProgress } from '@mui/material'

interface LoadingSpinnerProps {
  size?: 'small' | 'medium' | 'large'
  className?: string
}

export function LoadingSpinner({ size = 'medium', className = '' }: LoadingSpinnerProps) {
  const sizeMap = {
    small: 24,
    medium: 40,
    large: 60,
  }

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <CircularProgress size={sizeMap[size]} />
    </div>
  )
}
