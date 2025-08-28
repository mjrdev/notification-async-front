import { Routes } from '@angular/router';
import { Notification } from './page/notification/notification';

export const routes: Routes = [
    { path: '', redirectTo: 'notifications', pathMatch: 'full' },
    { path: 'notifications', component: Notification }
];
