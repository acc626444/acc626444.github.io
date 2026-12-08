class Apple {
  int x, y;
  int size = 20;
  public Apple() {
    x = int(random(8, 30)) * size;
    y = int(random(8, 30)) * size;
  }
  void move() {
    x = int(random(1, 30)) * size;
    y = int(random(1, 30)) * size;

    score++;
    if(score % 5 == 0){
    snakeTimerMax --;
    }
  }
  void display() {
    fill(#FF0303);
    strokeWeight(0);
    rect(x, y, size, size, 40);
  }
}
