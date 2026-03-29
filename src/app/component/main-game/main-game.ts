import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, QueryList, signal, ViewChild, ViewChildren, WritableSignal } from '@angular/core';
import { Alien } from '../alien/alien';
import { Bullets } from '../bullets/bullets';
import { Menu } from '../menu/menu';
import { EnemyBullets } from '../enemy-bullets/enemy-bullets';

@Component({
  selector: 'app-main-game',
  imports: [Menu, Alien, Bullets, EnemyBullets],
  templateUrl: './main-game.html',
  styleUrl: './main-game.css',
})
export class MainGame implements AfterViewInit, OnDestroy {
  gifUrl = '/images/explosion.gif?'
  aliens = signal<string[]>([]);
  bullets = signal<string[]>([]);
  enemyBullets = signal<string[]>([]);
  isFired = signal<number[]>([]);
  hasEnemyFired = signal<number[]>([]);
  private allBullets = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  private allEnemyBullets: number[] = [];
  menuType: boolean = true;
  showMenu: boolean = true;
  gameOver: boolean = true;
  private gameIsRunning: boolean = false;
  private alienAnimation!: Animation;
  private cycleCount: number = 0;
  private rowCount: number = 0;
  private offsetHeight: number = 0;
  private rightOrLeft: boolean = false;
  private leftPressed: boolean = false;
  private rightPressed: boolean = false;
  spaceshipAlive = signal<boolean>(true);
  score: number = 0;
  scoreMulti: number = 2.5;
  totalScore: number = 0;
  private intervalId!: number;

  @ViewChild('spaceInvadersCont') spaceInvadersCont!: ElementRef<HTMLDivElement>;
  @ViewChild('aliensCont') aliensCont!: ElementRef<HTMLDivElement>;
  @ViewChild('bottomRow') bottomRow!: ElementRef<HTMLDivElement>;
  @ViewChild('spaceship') spaceship!: ElementRef<HTMLImageElement>;
  @ViewChildren('bullets', { read: ElementRef }) bulletsElements!: QueryList<ElementRef<HTMLDivElement>>;
  @ViewChildren('enemyBullets', { read: ElementRef }) enemyBulletsElements!: QueryList<ElementRef<HTMLDivElement>>;
  @ViewChildren('aliens') aliensComponents!: QueryList<Alien>;

  ngAfterViewInit(): void {
    let dummyAlien: string[] = [];
    for (let i = 0; i < 50; i++) {
      dummyAlien.push('a');
    }
    this.aliens.set(dummyAlien);
    let dummyBullets: string[] = [];
    for (let i = 0; i < this.allBullets.length; i++) {
      dummyBullets.push('b');
    }
    this.bullets.set(dummyBullets);
    let dummyEnemyBullets: string[] = [];
    for (let i = 0; i < dummyAlien.length; i++) {
      this.allEnemyBullets.push(i);
      dummyEnemyBullets.push('e');
    }
    this.enemyBullets.set(dummyEnemyBullets);
    this.offsetHeight = Number(this.aliensCont.nativeElement.offsetHeight);
    this.bottomRow.nativeElement.scrollLeft = (this.bottomRow.nativeElement.scrollWidth - this.bottomRow.nativeElement.clientWidth) / 2;
  }

  startGame(): void {
    this.showMenu = false;
    this.gameIsRunning = true;
    this.menuType = false;
    this.spaceshipAlive.set(true);
    this.startAnimation(this.generateTranslate(-this.distanceFromBorder(false), 0));
    this.intervalId = setInterval(() => {
      let aliveCount = this.aliens().length;
      if (this.leftPressed) this.moveSpaceShip(5);
      if (this.rightPressed) this.moveSpaceShip(-5);
      this.aliensComponents.forEach(aliensComp => {
        if (!aliensComp.isAlive()) {
          aliveCount--;
        }
        if (aliensComp.isAlive() && this.checkOverlap(this.spaceship.nativeElement, aliensComp.fullAlienComp.nativeElement)) {
          this.gameEnded(false);
        }
        if (aliensComp.isAlive() && (Math.floor(Math.random() * 1200) + 1) === 1) {
          const spaceInvadersContRect = this.spaceInvadersCont.nativeElement.getBoundingClientRect();
          const alienRect = aliensComp.fullAlienComp.nativeElement.getBoundingClientRect();
          const left = alienRect.left - spaceInvadersContRect.left + aliensComp.fullAlienComp.nativeElement.offsetWidth / 2 - 4;
          const startAnim = alienRect.bottom;
          const endAnim = this.spaceInvadersCont.nativeElement.offsetHeight - this.spaceInvadersCont.nativeElement.offsetHeight * 0.04;
          this.fireBullet(left, startAnim, endAnim, this.allEnemyBullets, this.enemyBulletsElements, this.hasEnemyFired, Math.floor(Math.random() * 6000) + 1500);
        }
        this.bulletsElements.forEach(bulletsEle => {
          if (aliensComp.isAlive() && this.checkOverlap(bulletsEle.nativeElement, aliensComp.fullAlienComp.nativeElement)) {
            bulletsEle.nativeElement.getAnimations()[0].cancel();
            this.isFired.update(arr => arr.filter(bulletReturn => bulletReturn !== this.bulletsElements.toArray().indexOf(bulletsEle)));
            aliensComp.isAlive.set(false);
          }
        })
        this.enemyBulletsElements.forEach(enemyBulletsEle => {
          if (this.spaceshipAlive() && this.checkOverlap(enemyBulletsEle.nativeElement, this.spaceship.nativeElement)) {
            enemyBulletsEle.nativeElement.getAnimations()[0].cancel();
            this.hasEnemyFired.update(arr => arr.filter(bulletReturn => bulletReturn !== this.enemyBulletsElements.toArray().indexOf(enemyBulletsEle)));
            this.gameEnded(false);
          }
        })
      })
      this.scoreMulti >= 1 ? this.scoreMulti -= 0.0012 : this.scoreMulti = 1;
      this.score = (50 - aliveCount) * 100;
      if (aliveCount === 0) {
        this.gameEnded(true);
      }
    }, 16)
  }

  retryGame(): void {
    this.cycleCount = 0;
    this.rowCount = 0;
    this.rightOrLeft = false;
    this.aliensCont.nativeElement.getAnimations().forEach(anim => anim.cancel());
    this.resetBullets(this.bulletsElements, this.isFired);
    this.resetBullets(this.enemyBulletsElements, this.hasEnemyFired);
    this.aliensCont.nativeElement.animate(this.generateTranslate(0, 0), { duration: 0, iterations: 1, fill: 'forwards' }).finished.then(() => {
      this.aliensComponents.forEach(aliensComp => {
        if (!aliensComp.isAlive()) aliensComp.isAlive.set(true);
      })
      this.startGame();
    });
    this.bottomRow.nativeElement.scrollLeft = (this.bottomRow.nativeElement.scrollWidth - this.bottomRow.nativeElement.clientWidth) / 2;
    this.scoreMulti = 2.5;
    this.score = 0;
  }

  startAnimation(anim: Keyframe[]): void {
    if (this.cycleCount < 40) {
      let style = window.getComputedStyle(this.aliensCont.nativeElement);
      let domMatrix = new DOMMatrixReadOnly(style.transform);
      let currentX = domMatrix.m41;
      let currentY = domMatrix.m42;
      anim.unshift({ transform: `translate(${currentX}px, ${currentY}px)` })
      this.alienAnimation = this.aliensCont.nativeElement.animate(anim, { duration: (this.cycleCount % 2 === 0) ? (this.cycleCount === 0) ? 500 : 1000 : 200, iterations: 1, fill: 'forwards' });
      this.alienAnimation.finished.then(() => {
        this.aliensCont.nativeElement.style.transform = anim[1]['transform'] as string;;
        style = window.getComputedStyle(this.aliensCont.nativeElement);
        domMatrix = new DOMMatrixReadOnly(style.transform);
        currentX = domMatrix.m41;
        currentY = domMatrix.m42;
        if (this.cycleCount % 2 === 0) {
          this.cycleCount++;
          this.rowCount++;
          this.startAnimation(this.generateTranslate(currentX, (this.offsetHeight / 5) * this.rowCount));
          this.rightOrLeft = !this.rightOrLeft;
        } else {
          this.cycleCount++;
          if (this.rightOrLeft) {
            this.rightOrLeft = true;
            this.startAnimation(this.generateTranslate(this.distanceFromBorder(true) + currentX, currentY));
          } else {
            this.rightOrLeft = false;
            this.startAnimation(this.generateTranslate(-this.distanceFromBorder(false) + currentX, currentY));
          }
        }
      });
    } else {
      this.gameEnded(false);
    }
  }

  generateTranslate(xAxis: number, yAxis: number): Keyframe[] {
    return [
      { transform: 'translate(' + xAxis + 'px,' + yAxis + 'px)' }
    ];
  }

  @HostListener('window:keydown', ['$event'])
  onDirectionPressDown(e: KeyboardEvent) {
    if (e.repeat) return;
    if (!this.spaceshipAlive || !this.gameIsRunning) return;
    if (e.key === 'a') this.leftPressed = true;
    if (e.key === 'd') this.rightPressed = true;
    if (e.key === 'w') {
      if (this.isFired().length < 10) {
        const spaceInvadersContRect = this.spaceInvadersCont.nativeElement.getBoundingClientRect();
        const shipRect = this.spaceship.nativeElement.getBoundingClientRect();
        const left = shipRect.left - spaceInvadersContRect.left + this.spaceship.nativeElement.offsetWidth / 2 - 4;
        const startAnim = (this.spaceInvadersCont.nativeElement.clientHeight) * 0.85;
        this.fireBullet(left, startAnim, 0, this.allBullets, this.bulletsElements, this.isFired, 4000);
      }
    }
  }

  @HostListener('window:keyup', ['$event'])
  onDirectionPressUp(e: KeyboardEvent) {
    if (e.repeat) return;
    if (e.key === 'a') this.leftPressed = false;
    if (e.key === 'd') this.rightPressed = false;
  }

  ngOnDestroy() {
    clearInterval(this.intervalId);
  }

  private distanceFromBorder(direction: boolean): number {
    let minDist = -1;
    this.aliensComponents.forEach(aliensComponent => {
      if (aliensComponent.isAlive()) {
        let borderDist = 0;
        if (direction) {
          borderDist = Math.abs(this.spaceInvadersCont.nativeElement.getBoundingClientRect().right - aliensComponent.fullAlienComp.nativeElement.getBoundingClientRect().right);
        } else {
          borderDist = Math.abs(this.spaceInvadersCont.nativeElement.getBoundingClientRect().left - aliensComponent.fullAlienComp.nativeElement.getBoundingClientRect().left);
        }
        if (minDist === -1) {
          minDist = borderDist;
        } else if (minDist > borderDist) {
          minDist = borderDist;
        }
      }
    });
    return minDist;
  }

  private fireBullet(xAxis: number, yAxisStart: number, yAxisFinish: number, allBullets: number[], bulletElements: QueryList<ElementRef<HTMLDivElement>>, bulletsCurrentlyFired: WritableSignal<number[]>, duration: number): void {
    const availableBullets = allBullets.filter(dummyBullet => !bulletsCurrentlyFired().includes(dummyBullet));
    const bulletToFire = Math.min(...availableBullets);
    bulletsCurrentlyFired.update(arr => [...arr, bulletToFire]);
    const bulletEle = bulletElements.get(bulletToFire);
    if (!bulletEle) return;

    bulletEle.nativeElement.animate(
      [{ transform: 'translate(' + xAxis + 'px,' + yAxisStart + 'px)' },
      { transform: 'translate(' + xAxis + 'px,' + yAxisFinish + 'px)' }],
      { duration: duration, iterations: 1 }).finished.then(() => {
        bulletsCurrentlyFired.update(arr => arr.filter(returningBullet => returningBullet !== bulletToFire));
      });
  }

  private checkOverlap(ele_1: HTMLElement, ele_2: HTMLElement): boolean {
    const ele_1Rect = ele_1.getBoundingClientRect();
    const ele_2Rect = ele_2.getBoundingClientRect();

    return !(ele_1Rect.right < ele_2Rect.left ||
      ele_1Rect.left > ele_2Rect.right ||
      ele_1Rect.bottom < ele_2Rect.top ||
      ele_1Rect.top > ele_2Rect.bottom)
  }

  private moveSpaceShip(left: number): void {
    this.bottomRow.nativeElement.scrollBy({ left: left, behavior: 'auto' })
  }

  private gameEnded(gameEndState: boolean): void {
    this.totalScore = this.score * Number(this.scoreMulti.toFixed(2));
    this.gameIsRunning = false;
    gameEndState ? this.win() : this.lose();
    this.showMenu = true;
    this.alienAnimation.pause();
    clearInterval(this.intervalId);
  }

  private win(): void {
    this.gameOver = true;
  }

  private lose(): void {
    this.spaceshipAlive.set(false);
    this.gameOver = false;
  }

  private resetBullets(bulletElements: QueryList<ElementRef<HTMLDivElement>>, bulletsCurrentlyFired: WritableSignal<number[]>): void {
    bulletElements.forEach(bulletEle => {
      if (bulletsCurrentlyFired().includes(bulletElements.toArray().indexOf(bulletEle))) {
        bulletEle.nativeElement.getAnimations()[0].cancel();
      };
    });
    bulletsCurrentlyFired.set([]);
  }
}