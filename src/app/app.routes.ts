import { Routes } from '@angular/router';
import { MainGame } from './component/main-game/main-game';

export const routes: Routes = [
    {
        path: '',
        component: MainGame,
        title: 'Space-Invaders'
    }
];
