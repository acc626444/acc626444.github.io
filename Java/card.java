public class card {
	private int value;
	private String suit;

	public card (int v, String s) {
		value=v;
		suit=s;
	}
	public int get_value() {	
		return value;
	}
	public String get_suit() {
		return suit;
	}
	public String toString() {
		String val = "";
		switch(value) {
		case 14:
			val="A";
			break;
		case 13:
			val="K";
			break;
		case 12:
			val="Q";
			break;
		case 11:
			val="J";
			break;
		default:
			val+=value;
			break;
		}
		return val + " of " + suit + "s";
	}

}
