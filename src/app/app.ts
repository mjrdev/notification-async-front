import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  styles: [`
     @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap');

     *, body {
      font-family: 'Inter', sans-serif;
     }
     
  `],
  template: `<router-outlet></router-outlet>`,
})
export class App {
  protected readonly title = signal('vrsoft-front');
}
