'use client'

import React from 'react'
import { playSound } from '@/lib/sound'

interface PixelButtonProps {
  children: React.ReactNode
  onClick?: () => void
  variant?: 'primary' | 'secondary' | 'danger' | 'success' | 'special'
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  loading?: boolean
  className?: string
  type?: 'button' | 'submit' | 'reset'
}

const VARIANT_STYLES: Record<string, string> = {
  primary:   'border-gb-lightest text-gb-lightest hover:bg-gb-light hover:text-gb-darkest active:translate-y-0.5',
  secondary: 'border-gb-dark text-gb-light hover:bg-gb-dark hover:text-gb-lightest active:translate-y-0.5',
  danger:    'border-red-600 text-red-500 hover:bg-red-600 hover:text-gb-darkest active:translate-y-0.5',
  success:   'border-green-500 text-green-400 hover:bg-green-500 hover:text-gb-darkest active:translate-y-0.5',
  special:   'border-purple-500 text-purple-400 hover:bg-purple-500 hover:text-white active:translate-y-0.5',
}

const SIZE_STYLES: Record<string, string> = {
  sm: 'px-2 py-1 text-pixel-xs',
  md: 'px-4 py-2 text-pixel-xs',
  lg: 'px-6 py-3 text-pixel-sm',
}

export default function PixelButton({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  className = '',
  type = 'button',
}: PixelButtonProps) {
  const handleClick = () => {
    if (disabled || loading) return
    playSound('select')
    onClick?.()
  }

  return (
    <button
      type={type}
      onClick={handleClick}
      disabled={disabled || loading}
      className={`
        relative border-2 font-pixel transition-all duration-75
        ${VARIANT_STYLES[variant]}
        ${SIZE_STYLES[size]}
        ${disabled || loading ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}
        ${className}
      `}
      style={{
        boxShadow: disabled || loading
          ? 'none'
          : '3px 3px 0px 0px rgba(0,0,0,0.5)',
      }}
    >
      {loading ? (
        <span className="flex items-center gap-2">
          <span className="animate-blink">■</span>
          <span>LOADING</span>
        </span>
      ) : (
        children
      )}
    </button>
  )
}
