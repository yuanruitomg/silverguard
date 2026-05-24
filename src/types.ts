/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface OnboardingData {
  householdSize: string;
  commonItems: string[];
  alertStyle: {
    sound: boolean;
    vibration: boolean;
    popup: boolean;
  };
}

export interface FoodItem {
  id: string;
  name: string;
  category: "vegetables" | "meat" | "dairy" | "cooked";
  expiryDays: number;
  addedDate: string;
}

export type NotificationFrequency = "low" | "medium" | "high";

export interface AppSettings {
  adminMode: boolean;
  notificationFrequency: NotificationFrequency;
  silentMode: boolean;
  waterVapour: number;
  humidityRatio: number;
  wifiName: string;
  cameraActive: boolean;
  onlyLocal: boolean;
}
