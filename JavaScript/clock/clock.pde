PImage clock;
float microseconds;
float seconds;
float minutes;
float hours;
PFont font;
String[] monthList = {"janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"};
String[] dayList = {"lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"};
void setup() {
  size(389, 391);
  clock = loadImage("clock2.jpg");
  textAlign(CENTER, CENTER);
  font = createFont("hotkiss.ttf", 30);
  textFont(font);
}
void draw() {
  background(162);
  image(clock, 0, 0);
  translate(width/2, height/2);
  //date
  fill(225);
  fill(0);
  textSize(28);
  text(dayList [4], -144, 183);
  text(day(), -83, 184);
  text(monthList[month()-1], -36, 185);
  text(year(), 27, 186);
  //microseconds
  pushMatrix();
  stroke(225, 0, 0);
  strokeWeight(1);
  microseconds = radians(map(millis(), 0, 1000, 0, 360));
  rotate(microseconds);
  line(0, 0, 0, -220);
  popMatrix();
  //seconds
  pushMatrix();
  stroke(225, 0, 0);
  strokeWeight(3);
  seconds = radians(map(second(), 0, 59, 0, 360));
  rotate(seconds);
  line(0, 0, 0, -180);
  popMatrix();
  //minutes
  pushMatrix();
  stroke(4, 236, 251);
  strokeWeight(5);
  minutes = radians(map(minute(), 0, 60, 0, 360));
  rotate(minutes);
  line(0, 0, 0, -150);
  popMatrix();
  //hours
  pushMatrix();
  stroke(1, 246, 36);
  strokeWeight(5);
  hours = radians(map(hour(), 0, 3540, 0, 360));
  rotate(hours);
  line(0, 0, 0, -114);
  popMatrix();
  println(second());
  //digital start
  fill(194);
  rect(57, 170, 128, 29);
  fill(0);
  textSize(16);
  text(second(), 131, 177);
  textSize(48);
  text(":", 90, 180);
  textSize(33);
  text(minute(), 108, 183);
  textSize(33);
  text(hour(), 73, 183);
  textSize(17);
  text(millis(), 165, 188);
  //middle clock cap
  fill(0);
  ellipse(1, 1, 25, 25);
}
