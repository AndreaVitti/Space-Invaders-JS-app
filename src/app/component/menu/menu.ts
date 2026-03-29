import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-menu',
  imports: [],
  templateUrl: './menu.html',
  styleUrl: './menu.css',
})
export class Menu {
  @Input() menuType: boolean = true;
  @Input() gameOver: boolean = true;
  @Input() score: number = 0;
  @Output() start = new EventEmitter<void>;
  @Output() retry = new EventEmitter<void>;

  onStart(): void {
    this.start.emit();
  }

  onRetry(): void {
    this.retry.emit();
  }
}
