import java.io.IOException;
import java.util.Scanner;
public class Battle_ships {
	public static void board(String [][] a) {      //clear board
		int[] d=new int[11];
		for(int w=0; w<11; w++) {
			d[w]= w;
		}
		String[] i= {"  ", "a ","b ", "c ", "d ", "e ", "f ", "g ", "h ", "i ", "j "};
		for(int b=0; b<11 ;b++) {
			for(int c=0; c<11 ; c++) {
				a[b][c] = "+ ";
				if(b==0) {
					a[b][c]= "" + d[c] + " ";
				}
				if(c==0) {
					a[b][c]= i[b];
				}
			}
		}
	}
	public static void print_board(String[][] q) {        //prints board
		for(int a=0; a<11; a++) {
			for(int d=0; d<11; d++) {
				System.out.print(q[a][d]);
			}
			System.out.println();
		}
	}
	public static void place_board1(int size, String [][] q) {      //places a ship
		try (Scanner j = new Scanner(System.in)) {
			try	(Scanner k = new Scanner(System.in)){
				int w;
				System.out.println("Give cordinate y (in numbers)");
				w=j.nextInt();
				String h;
				System.out.println("Give cordinate x (in letters)");
				h=k.nextLine();
				int y=1;
				if(h.equals("a")) {
					y=1;
				}
				else if(h.equals("b")) {
					y=2;
				}
				else if(h.equals("c")) {
					y=3;
				}
				else if(h.equals("d")) {
					y=4;
				}
				else if(h.equals("e")) {
					y=5;
				}
				else if(h.equals("f")) {
					y=6;
				}
				else if(h.equals("g")) {
					y=7;
				}
				else if(h.equals("h")) {
					y=8;
				}
				else if(h.equals("i")) {
					y=9;
				}
				else if(h.equals("j")) {
					y=10;
				}
				else {
					if(h.contains("1")||h.contains("2")||h.contains("3")||h.contains("4")||h.contains("5")||h.contains("6")||h.contains("7")||h.contains("8")||h.contains("9")||h.contains("0")) {
						System.out.println("please use letters");
						place_board1(size, q);
						return;
					}
					System.out.println("check your spelling!");
					place_board1(size, q);
					return;
				}
				System.out.println("Give a direction (up and down/ left to right)");
				h=k.nextLine();	
				for(int bob=0; bob<size; bob++) {
					if(h.equals("up and down")) {
						if(q[y+bob][w]!="+ ") {
							System.out.println("try again!");
							place_board1(size, q);
							return;
						}
					}
					else if(h.equals("left to right")) {
						if(q[y][w+bob]!="+ ") {
							System.out.println("try again!");
							place_board1(size, q);
							return;
						}
					}
					else {
						System.out.println("chech your spelling!");
						place_board1(size, q);
						return;
					}
				}			
				for(int a=0; a<size; a++) {
					if(h.equals("up and down")) {
						q[y+a][w]="0 ";
					}
					else {
						q[y][w+a]="0 ";
					}
				}
			}
			print_board(q);
			System.out.println();
		}
	}
	public static String shot (String[][] q, Scanner a){       //shots fired
		String spot;
		int spot_b;
		System.out.println("Where do you want to hit?");
		System.out.println("Number");
		spot=a.nextLine();
		if(spot.contains("a")||spot.contains("b")||spot.contains("c")||spot.contains("d")||spot.contains("e")||spot.contains("f")||spot.contains("g")||spot.contains("h")||spot.contains("i")||spot.contains("j")) {
			System.out.println("please use numbers");
			return shot(q, a);
		}
		else {
			System.out.println(spot);
			spot_b = Integer.parseInt(spot);
		}
		String spot_a;
		System.out.println("Letters");
		spot_a=a.nextLine();
		int y;
		if(spot_a.equals("a")) {
			y=1;
		}
		else if(spot_a.equals("b")) {
			y=2;
		}
		else if(spot_a.equals("c")) {
			y=3;
		}
		else if(spot_a.equals("d")) {
			y=4;
		}
		else if(spot_a.equals("e")) {
			y=5;
		}
		else if(spot_a.equals("f")) {
			y=6;
		}
		else if(spot_a.equals("g")) {
			y=7;
		}
		else if(spot_a.equals("h")) {
			y=8;
		}
		else if(spot_a.equals("i")) {
			y=9;
		}
		else if(spot_a.equals("j")) {
			y=10;
		}
		else {
			if(spot_a.contains("1")||spot_a.contains("2")||spot_a.contains("3")||spot_a.contains("4")||spot_a.contains("5")||spot_a.contains("6")||spot_a.contains("7")||spot_a.contains("8")||spot_a.contains("9")||spot_a.contains("0")) {
				System.out.println("please use letters");
				return shot(q, a);
			}
			System.out.println("check your spelling!");
			return shot(q, a);
		}
		if (q[y][spot_b]=="x "||q[y][spot_b]=="- ") {     //shot already done
			System.out.println("try again");
			System.out.println();
			return shot(q, a);
		}
		else if(q[y][spot_b]=="+ ") {     //shot hits water 
			q[y][spot_b]="- ";
			print_board(q);
			System.out.println();
			return "- ";
		}
		else {    //shot hits a ship
			q[y][spot_b]="x ";
			print_board(q);
			System.out.println();
			return "x ";
		}
	}
	public static boolean win_lose (String[][] q, String shotresult){      //win or lose
		int f=0;
		boolean b=true;

		for(int a=0; a<11; a++) {
			for(int c=0; c<11; c++) {
				if(q[a][c].equals("x ")) {
					f++;
				}
			}
		}	
		if(f<17) {
			b=true;
		}	
		else {
			b=false;
		}
		return b;
	}
	public static void main (String[] arg) throws IOException {       //main part
		try (Scanner scanner = new Scanner(System.in)) {
			String [][] d = new String [11][11];
			String [][] d2 = new String [11][11];
			board(d2);
			board(d);
			print_board(d2);
			System.out.println();
			print_board(d);
			boolean start = true;
			System.out.println();
			System.out.println("player 1");
			place_board1(5, d);
			place_board1(4, d);
			place_board1(3, d);
			place_board1(3, d);
			place_board1(2, d);
			for (int b=0; b<50; b++) {
				System.out.println("");
			}
			System.out.println("player 2");
			place_board1(5, d2);
			place_board1(4, d2);
			place_board1(3, d2);
			place_board1(3, d2);
			place_board1(2, d2);
			for (int b=0; b<50; b++) {
				System.out.println("");
			}
			while(start) {
				if(start==true) {
					System.out.println("player 1");
					System.out.println();
					String shotresult=shot(d, scanner);
					start = win_lose(d, shotresult);
				}
				if(start==true) {
					System.out.println("player 2");
					System.out.println();
					System.out.println(System.in.available());
					String shotresult_2=shot(d2, scanner);
					start = win_lose(d2, shotresult_2);
				}
			}
		}
	}
}
