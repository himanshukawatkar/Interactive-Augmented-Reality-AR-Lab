/**
 * Per-kit AR marker configurations.
 * 
 * Moved to: src/ar/config/kitArConfigs.ts
 * This file contains all AR marker positions, connections, and component metadata.
 */

export type ComponentType =
  | 'ic-dip'        // DIP IC package (741, 555, NAND gate ICs)
  | 'transistor'    // TO-92 transistor (BC548, etc.)
  | 'resistor'      // Axial resistor with colour bands
  | 'capacitor'     // Electrolytic capacitor (upright cylinder)
  | 'led'           // LED indicator
  | 'switch'        // Rocker / toggle switch
  | 'terminal'      // Banana-plug input / output terminal socket
  | 'potentiometer' // Variable resistor / trim-pot

export type ArMarker = {
  id: string
  label: string
  description: string
  x: number
  y: number
  hw: number
  hh: number
  color: string
  step: number
  componentType?: ComponentType
}

export type ArConnection = {
  fromId: string
  toId: string
  color: string
}

export type KitArConfig = {
  arTarget: string
  kitImage: string
  imageAspect: number
  steps: string[]
  markers: ArMarker[]
  connections: ArConnection[]
}

// Import the original configs from your project and re-export them
// The full KIT_AR_CONFIGS object should be moved to this file
// For now, placeholder - copy the full configs from the original file

export const KIT_AR_CONFIGS: Record<string, KitArConfig> = {
  // Configs to be populated from original kitArConfigs.ts
}
