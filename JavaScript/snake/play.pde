boolean up = false;
boolean down = false;
boolean left = false;
boolean right = false;
int snakeTimer = 0;
int snakeTimerMax = 25;
int score = 0;
int highscore = 0;
void play() {
  background(0);
  displayHighScore();
  displayScore();
  displaysnake();
  movesnake();
  apple.display();
  appleTouch();
  checkGameover();
}
void displayScore() {
  textSize(30);
  fill(#03FFF0);
  text("Score    "+ score, 93, 13);
  textSize(42);
  text(":", 131, 11);
}
void displayHighScore() {
  textSize(30);
  fill(#03FFF0);
  text("high Score    "+ highscore, 433, 13);
  textSize(42);
  text(":", 506, 11);
}
void movesnake() {
  snakeTimer++;
  if (snakeTimer >= snakeTimerMax) {
    snakeTimer = 0;
    snake head = snakeList.get(0);
    if (right) {
      snakeList.add(0, new snake(head.x + head.size, head.y));
      snakeList.remove(snakeList.size()-1);
    }
    if (left) {
      snakeList.add(0, new snake(head.x - head.size, head.y));
      snakeList.remove(snakeList.size()-1);
    }
    if (down) {
      snakeList.add(0, new snake(head.x, head.y + head.size));
      snakeList.remove(snakeList.size()-1);
    }
    if (up) {
      snakeList.add(0, new snake(head.x, head.y - head.size));
      snakeList.remove(snakeList.size()-1);
    }
  }
}
void appleTouch() {
  if (snakeList.get(0).x == apple.x && snakeList.get(0).y == apple.y) {
    snake head = snakeList.get(0);
    apple.move();
    if (right) {
      snakeList.add(0, new snake(head.x + head.size, head.y));
    } else if (left) {
      snakeList.add(0, new snake(head.x - head.size, head.y));
    } else if (down) {
      snakeList.add(0, new snake(head.x, head.y + head.size));
    } else if (up) {
      snakeList.add(0, new snake(head.x, head.y - head.size));
    }
  }
}
void checkGameover() {
  snake head = snakeList.get(0);
  //snake --> wall
  if (head.x >=width || head.x <= 0 ||head.y >= height || head.y <= 0) {
    gameover = true;
  }
  //snake --> snake
  if (snakeList.size() > 1) {
    for (int i = 1; i < snakeList.size(); i++) {
      if (head.x == snakeList.get(i).x && head.y == snakeList.get(i).y) {
        gameover =true;
      }
    }
  }
}
void displaysnake() {
  for (snake s : snakeList) {
    s.display();
  }
}
