void keyPressed() {  
  if ((keyCode == RIGHT || key == 'd') && left == false) {
    right = true;
    left = false;
    down = false;
    up = false;
  }
  if ((keyCode == LEFT || key == 'a') && right == false) {
    left = true;
    right = false;
    down = false;
    up = false;
  }
  if ((keyCode == DOWN || key == 's') && up == false) {
    down = true;
    left = false;
    right = false;
    up = false;
  }
  if ((keyCode == UP || key == 'w') && down == false) {
    up = true;
    left = false;
    down = false;
    right = false;
  }
}
void keyReleased() {
}
