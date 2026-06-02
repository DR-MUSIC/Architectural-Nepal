/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface DeveloperInfo {
  name: string;
  qualification: string;
  college: string;
  location: string;
  bio: string;
}

export type TimeOfDay = "sunrise" | "noon" | "sunset" | "night";

export interface LightingConfig {
  ambientIntensity: number;
  ambientColor: string;
  sunIntensity: number;
  sunColor: string;
  sunPosition: [number, number, number];
  pointLightStrength: number;
  pointLightColor: string;
  shadowsEnabled: boolean;
  fogColor: string;
  fogDensity: number;
}

export type CameraPreset = "front" | "detail" | "top" | "closeUp" | "birdsEye";

export interface ArchitecturalDetail {
  id: string;
  name: string;
  localName: string;
  location: string;
  style: string;
  era: string;
  imageUrl: string;
  coordinates: string;
  description: string;
  architecturalStyle: string;
  history: string;
  facts: string[];
  dimensions: {
    height: string;
    floors: number | string;
    significance: string;
  };
}
