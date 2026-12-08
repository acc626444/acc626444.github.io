import java.util.concurrent.*;
CopyOnWriteArrayList<snake> snakeList = new CopyOnWriteArrayList<snake>();
boolean pause = true;
boolean gameover = false;
PFont font;
Apple apple;
void setup() {
  size(600, 600);
  rectMode(CENTER);
  textAlign(CENTER, CENTER);
  font = createFont("Minecraft Evenings.otf", 30);
  textFont(font);
  snakeList.add(new snake(width/2, height/2));
  apple = new Apple();
}
