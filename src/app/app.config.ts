import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideDatabase, getDatabase } from '@angular/fire/database';
import { initializeApp, getApps } from 'firebase/app'; 
import { getAnalytics } from 'firebase/analytics';
import { provideFirebaseApp } from '@angular/fire/app';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeuix/themes/aura';
import { ConfirmationService, MessageService } from 'primeng/api';

const firebaseConfig = {
  apiKey: "AIzaSyBKUS5nd-pffEA4fJmbgEUSeNttMCzWsig",
  authDomain: "nuvo1-609a4.firebaseapp.com",
  databaseURL: "https://nuvo1-609a4-default-rtdb.firebaseio.com",
  projectId: "nuvo1-609a4",
  storageBucket: "nuvo1-609a4.appspot.com", 
  messagingSenderId: "811373460717",
  appId: "1:811373460717:web:99763c8dff7783e7bb20e4",
  measurementId: "G-9NQB9T5LVD"
};

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideClientHydration(withEventReplay()),
    provideFirebaseApp(() => {
      const apps = getApps();
      return apps.length === 0 ? initializeApp(firebaseConfig) : apps[0];
    }),
    provideDatabase(() => getDatabase()),
        provideAnimationsAsync(),
        providePrimeNG({
            theme: {
                preset: Aura
            }
        }),
        ConfirmationService,
        MessageService
  ]
};
