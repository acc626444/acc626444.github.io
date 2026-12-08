void draw() {
  //pause
  if (pause) {
    fill(0);
    background(#00FF1B);
    textSize(50);
    text( "CLICK TO PLAY", width/2, height/2);
  } else if (gameover) {
    background(#FF0000);
    textSize(90);
    fill(#00FFDF);
    text("Score    "+ score, 301, 159);
    fill(#009FFF);
    textSize(125);
    text(":", 406, 153);
    fill(#8B00FF);
    textSize(44);
    text( "CLICK TO PLAY AGAIN", width/2, height/2);
    if (score > highscore) {
      highscore = score;
    }
    textSize(71);
    fill(#00FFDF);
    text("high Score    "+ highscore, 292, 416);
    fill(#009FFF);
    textSize(87);
    text(":", 466, 415);
  } else {
    play();
  }
}
void mouseReleased() {
  if (gameover == false) {
    pause = !pause;
  } else {
    score = 0;
    snakeList.clear();
    snakeList.add(new snake(width/2, height/2));
    gameover = false;
    pause = true;

    up = false;
    down = false;
    right = false;
    left = false;
  }
}
