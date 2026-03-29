import { Component, ElementRef, Input, signal, ViewChild } from '@angular/core';

@Component({
  selector: 'app-alien',
  standalone: true,
  imports: [],
  templateUrl: './alien.html',
  styleUrl: './alien.css',
})
export class Alien {
  isAlive = signal<boolean>(true);

  @Input() src !: string;
  @ViewChild('fullAlienComp') fullAlienComp!: ElementRef<HTMLDivElement>;
}
