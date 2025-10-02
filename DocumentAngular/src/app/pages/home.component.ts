import { Component } from '@angular/core';
import { HeaderComponent } from "./header.component";
import { RouterOutlet } from '@angular/router';


@Component({
  selector: 'app-home',
  standalone: true,
  imports: [HeaderComponent, RouterOutlet],
  templateUrl: './home-page.component.html',
})
export class HomeComponent {

}
