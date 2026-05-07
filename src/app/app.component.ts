import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/**
 * Root component — minimal shell that just renders the router outlet.
 * All layout is handled by ShellComponent inside the route tree.
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: '<router-outlet></router-outlet>'
})
export class AppComponent {}
