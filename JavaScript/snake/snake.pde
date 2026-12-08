class snake {
  int x;
  int y;
  int size = 20;
  public snake(int _x, int _y) {
    x = _x;
    y = _y;
  }
  void display() {
    fill(#FC05D4);
    strokeWeight(0);
    rect(x, y, size, size, 40);
  }
}
