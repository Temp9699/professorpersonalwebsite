'use client'
import React from 'react'

import { ThemeProvider } from './Theme'

export const PreviewContext = React.createContext(false)
export const Providers: React.FC<{
  children: React.ReactNode
  preview: boolean
}> = ({ children, preview }) => {
  return (
    <PreviewContext.Provider value={preview}>
      <ThemeProvider>{children}</ThemeProvider>
    </PreviewContext.Provider>
  )
}
