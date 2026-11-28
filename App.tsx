import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { StatusBar } from 'expo-status-bar';
import { SessionProvider } from './src/session/SessionContext';
import { PreferencesProvider } from './src/contexts/PreferencesContext';
import { ToastProvider } from './src/contexts/ToastContext';
import { LocationProvider } from './src/contexts/LocationContext';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <SessionProvider>
      <PreferencesProvider>
        <LocationProvider>
          <SafeAreaProvider>
            <ToastProvider>
              <NavigationContainer>
                <AppNavigator />
              </NavigationContainer>
            </ToastProvider>
            <StatusBar style="auto" />
          </SafeAreaProvider>
        </LocationProvider>
      </PreferencesProvider>
    </SessionProvider>
  );
}
