qwe="yes"
while qwe=="yes":
  board = []


  for i in range(3):
    temp = []
    for j in range(3):
      temp.append(" ")
    board.append(temp)
  # temp = [__ __ __]
  #[[__ __ __]
  # [__ __ __]
  # [__ __ __]]

  #print 
  #board [x][y]
  #board [row][column]

  count = 0
  letter = "x"

  while(count<9):
    for c in range(3):
      for d in range(3):
        print(board[c][d]+" | ",end='')
      print()

    axd=int(input("Give an x-coordinate:  "))
    ayd=int(input("Give me y-coordinate:  "))

    while ayd<0 or ayd>3 or axd<0 or axd >3 or board[ayd][axd]=="x" or board[ayd][axd]=="o":
      print("try again")
      axd=int(input("Give an x-coordinate:  "))
      ayd=int(input("Give me y-coordinate:  "))
    
    #the user putting down their piece
    board[ayd][axd]=letter
    count+=1

    #check if someone won
    for q in range(3):
      #row
      if board[q][0]==letter and board[q][1]==letter and board[q][2]==letter:
        for c in range(3):
          for d in range(3):
            print(board[c][d]+" | ",end='')
          print()
        print(letter, "wins!")
        count=10
        #column
      if board[0][q]==letter and board[1][q]==letter and board[2][q]==letter:
        for c in range(3):
          for d in range(3):
            print(board[c][d]+" | ",end='')
          print()
        print(letter, "wins!")
        count=10
    
    #top left to dowm right
    if board[0][0]==letter and board[1][1]==letter and board[2][2]==letter:
      for c in range(3):
        for d in range(3):
          print(board[c][d]+" | ",end='')
        print()
      print(letter, "wins!")
      count=10
    
    #up right to down
    if board[0][2]==letter and board[1][1]==letter and board[2][0]==letter:
      for c in range(3):
        for d in range(3):
          print(board[c][d]+" | ",end='')
        print()
      print(letter, "wins!")
      count=10
    
    #flip x to o or vice versa
    if letter == "x":
      letter = "o"
    else:
      letter = "x"
    
    if count == 9: 
      print("Tie!")
    print()
    if count== 10:
      qwe=input("Do you want to play again?    ")
      if qwe=="no":
        print("thank yu for using my program. Have a nice nice day.")
        break
      elif qwe=="yes":
          cout = 0
      else:
        qwe=input("Do you want to play again?    ")
        print("try again")
