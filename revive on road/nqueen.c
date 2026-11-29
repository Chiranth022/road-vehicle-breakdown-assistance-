#include <stdio.h>
#include <math.h>
#include <stdlib.h>

int board[20], count = 0;

// Function to check if queen can be placed
int place(int row, int column) {
    for (int i = 1; i < row; i++) {
        if (board[i] == column || abs(board[i] - column) == abs(i - row))
            return 0;
    }
    return 1;
}

// Function to print a solution
void print(int n) {
    int i, j;
    count++;
    printf("\nSolution %d:\n", count);
    
    for (i = 1; i <= n; i++) {
        for (j = 1; j <= n; j++) {
            if (board[i] == j)
                printf(" Q ");
            else
                printf(" * ");
        }
        printf("\n");
    }
}

// Recursive function to place queens
void queen(int row, int n) {
    for (int column = 1; column <= n; column++) {
        if (place(row, column)) {
            board[row] = column;
            if (row == n)
                print(n);
            else
                queen(row + 1, n);
        }
    }
}

// Main function
int main() {
    int n;
    printf("N-Queen problem using Backtracking\n");
    printf("Enter the number of queens: ");
    scanf("%d", &n);
    queen(1, n);
    return 0;
}